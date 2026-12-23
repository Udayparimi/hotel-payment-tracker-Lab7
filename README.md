# Hotel tracker · Lab 7 · File storage

**Can a small reception desk keep a ledger without a database service?** A single operator can register sample guests, review payments and inspect a minimal activity log. This lab explores the move from browser state to a file-backed API.

<a href="docs/review/desktop.webp"><img width="75%" src="docs/review/desktop.webp" alt="Payment records and status totals on the hotel desk"></a> <a href="docs/review/mobile.webp"><img width="22%" src="docs/review/mobile.webp" alt="Payment records and status totals on the hotel desk on a phone"></a>

*Fictional payment records in a local browser demo · [Desktop](docs/review/desktop.webp) · [Mobile](docs/review/mobile.webp)*

## How it works

React and Vite call an Express process. It validates records, assigns identifiers and writes customer and payment JSON outside the web root. Activity entries omit guest names and amounts.

**Collected revenue** includes Paid rows only. **Pending** is the outstanding balance. **Billed** is the sum of the two. This project records payments and does not process money.

## Run locally

Use Node.js 24 with npm. In the first terminal run the following from the repository root.

```sh
cd hotel-tracker-react
npm ci
node server/server.js
```

In a second terminal, enter `hotel-tracker-react` and run `npm run dev`. Open the Vite URL on port 5173. The default API uses a fresh temporary directory outside the site each time it starts. Use `HOTEL_DATA_DIR` only for a deliberately persistent installation.

## Try it and verify

1. Register a fictional guest and add one paid and one pending payment.
2. Filter payment records and check the totals. Delete a test entry and open the activity log.
3. Verify the log reports the action without the guest’s name or amount. A development restart opens a fresh demo unless you explicitly set a persistent folder.

Run `npm run build` in hotel-tracker-react for the production bundle.

## Access and recovery

Use synthetic data on loopback. Development access is unauthenticated. The private HTTPS configuration supports a single trusted operator. Keep guest files outside the site. Follow the [operations guide](OPERATIONS.md) for HTTPS, secret separation, encrypted archives, restore drills and an optional backup timer. Run `python ops/test_backup.py` after installing the recovery dependencies. No live service or backup schedule is enabled by this repository.

**Next step** · Move to a transactional store before allowing concurrent writers.

### Media and license

The screenshots show this project running locally. Dependencies retain their own licenses. No standalone project license is included. Ask the author before redistribution.
