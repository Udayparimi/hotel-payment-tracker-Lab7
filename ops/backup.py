"""Encrypted application-data backups. Invoke with create, verify or restore."""
import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import secrets
import stat
import sys

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

PROJECT = "hotel-payment-tracker-Lab7"
HEADER = b"APP-BACKUP-1/" + PROJECT.encode() + b"\n"
ROOT = Path(__file__).resolve().parents[1]
LIMIT = 128 * 1024 * 1024


def external(value):
    path = Path(value).expanduser()
    if not path.is_absolute() or path.is_symlink():
        raise ValueError("Absolute external path required")
    path = path.resolve()
    if path.is_relative_to(ROOT):
        raise ValueError("Keep data outside the checkout")
    return path


def private(path):
    if os.name == "posix" and stat.S_IMODE(path.stat().st_mode) & 0o077:
        raise PermissionError("Use owner-only permissions")


def write_new(path, content):
    with open(path, "xb", opener=lambda name, flags: os.open(name, flags, 0o600)) as stream:
        stream.write(content)
        stream.flush()
        os.fsync(stream.fileno())


def read_archive(path, cipher):
    if path.stat().st_size > LIMIT + len(HEADER) + 28:
        raise ValueError("Archive exceeds application limit")
    data = path.read_bytes()
    if not data.startswith(HEADER):
        raise ValueError("Wrong application or backup version")
    payload = data[len(HEADER):]
    return cipher.decrypt(payload[:12], payload[12:], HEADER)


FIELDS = {
    "customers.json": {"id", "name", "email", "room", "checkin", "gender", "phone", "address"},
    "payments.json": {"id", "customer", "room", "amount", "status"},
}


def snapshot():
    folder = external(os.environ["HOTEL_DATA_DIR"])

    def capture():
        return {name: external(folder / name).read_bytes() for name in FIELDS}

    first = capture()
    if first != capture():
        raise RuntimeError("Data changed during backup")
    data = {}
    for name, fields in FIELDS.items():
        rows = json.loads(first[name])
        data[name] = [{k: v for k, v in row.items() if k in fields} for row in rows]
    return json.dumps(data, allow_nan=False).encode()


def validate(raw):
    data = json.loads(raw)
    if data.keys() != FIELDS.keys():
        raise ValueError("Unexpected data file")
    for name, rows in data.items():
        if not isinstance(rows, list) or not all(set(row).issubset(FIELDS[name]) for row in rows):
            raise ValueError("Unexpected record")
    return data


def restore(raw):
    dest = external(os.environ["RESTORE_PATH"])
    dest.mkdir(mode=0o700, exist_ok=False)
    for name, rows in validate(raw).items():
        write_new(dest / name, json.dumps(rows, indent=2).encode())
    write_new(dest / "activity.log", b"")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["create", "verify", "restore"])
    parser.add_argument("archive", nargs="?")
    args = parser.parse_args()
    if (args.action == "create") != (args.archive is None):
        parser.error("Provide the archive path only for verify and restore")
    key = external(os.environ["BACKUP_KEY_FILE"])
    private(key)
    material = bytes.fromhex(key.read_text(encoding="ascii").strip())
    if len(material) != 32:
        raise ValueError("Expected 32 bytes")
    cipher = AESGCM(material)
    if args.action == "create":
        folder = external(os.environ["BACKUP_DIR"])
        private(folder)
        if not folder.is_dir() or key.is_relative_to(folder):
            raise ValueError("Use separate storage for the key and backups")
        raw = snapshot()
        validate(raw)
        if len(raw) > LIMIT:
            raise ValueError("Dataset too large for this tool")
        nonce = secrets.token_bytes(12)
        sealed = HEADER + nonce + cipher.encrypt(nonce, raw, HEADER)
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        dest = folder / f"{PROJECT}-{stamp}-{secrets.token_hex(6)}.enc"
        write_new(dest, sealed)
        if read_archive(dest, cipher) != raw:
            raise ValueError("Read-back check failed")
        print("Encrypted and verified", dest.name)
    else:
        raw = read_archive(external(args.archive), cipher)
        validate(raw)
        if args.action == "restore":
            restore(raw)
        print(args.action.capitalize(), "complete")


if __name__ == "__main__":
    try:
        main()
    except Exception:
        # Driver errors may contain connection strings, filenames or document values.
        sys.exit("Backup operation failed. Check permissions, storage, key, archive and target. See OPERATIONS.md.")
