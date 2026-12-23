# Hotel tracker

From `hotel-tracker-react` install dependencies with `npm ci`. Start the API with `node server/server.js` and the frontend with `npm run dev`.

## Storage

The demo starts with an empty set of records on each API launch. It writes data outside the web root in a temporary directory. For a trusted local installation set `HOTEL_DATA_DIR` to a private directory outside the checkout. Activity entries record the action without customer names or payment amounts.

## Local development boundary

This is a single-user demo. Use synthetic data. The API binds to 127.0.0.1, limits request sizes, rejects unrecognized origins and disables response caching. Use a local development server on port 3000, 4173, 5173, 5500, 8000 or 8080. Use the included frontend dev server.

Do not expose this API through a public tunnel. An origin check does not authenticate users. Keep credentials in an untracked environment file.

## Interface notes

The ledger uses aggregate values from the displayed transactions. Pending payments are excluded from collected revenue. The interface uses original CSS and no new third-party artwork.

## Private operator mode

This project is for one trusted operator. Local development is loopback-only and uses demo data. Never expose development servers to the network.

For a private installation use Node 24 and set NODE_ENV=production, SITE_ORIGIN (exact HTTPS origin without a trailing slash), HOTEL_DATA_DIR (dedicated storage) and OPERATOR_KEY (at least 32 random URL-safe characters) at runtime on the backend. Keep secrets out of client builds, source control, logs and screenshots.

Require authentication at an HTTPS reverse proxy on the same host for every page and API. Replace any incoming X-Operator-Key with the server-side key after authenticating, send Host 127.0.0.1 to Express and preserve Origin. Disable caching and keep the backend on loopback. Serve hotel-tracker-react/dist and forward /api to Express. Use only a fresh private data directory and one process. Back up existing data before any migration. Verify denied and authorized access before loading records. This is a record tracker, not a payment processor.
