# BalanceLoop

A local personal finance ledger for the Frigga Cloud Labs Software Developer Intern assessment. A loan changes the cash in your wallet without changing what you earned or spent. BalanceLoop shows cash today, what others owe you and what you would have after every loan closes.

![Dashboard with synthetic test records](screenshots/dashboard.png)

## What you can do

- Record, edit, search, filter and delete income and expenses. Start from zero or enter opening funds as income.
- Track lending and borrowing by person, due date and status. Overdue loans stay visible. Confirm full repayment once and retain a locked record.
- Choose a month, set or change a spending cap and see category totals. Warnings begin at 80% and distinguish reaching the cap from overspending.
- Review recent activity, outstanding debts and all-time balances alongside monthly spending.

## Run locally on Windows

Use modern Node.js (tested on 26.15.1), npm, Git and a running MongoDB Community Server on port 27017. Chrome is needed for the optional browser suite. From the repository root in PowerShell run

```powershell
Get-Service MongoDB
npm.cmd run setup
npm.cmd run dev
```

Setup runs npm ci using the shared package-lock.json. Open [BalanceLoop](http://localhost:5173) and check [API health](http://localhost:5000/api/health). Stop both processes with Ctrl+C. Run `npm.cmd run build` to produce client/dist.

Defaults work without environment files. For overrides copy server/.env.example to server/.env and client/.env.example to client/.env. Restart after changes.

| Variable | Default |
|---|---|
| MONGO_URI | mongodb://127.0.0.1:27017/balanceloop |
| PORT | 5000 |
| CLIENT_URL | http://localhost:5173 |
| VITE_API_URL | http://localhost:5000/api |

Keep both services on loopback. There is no sign-in. Never point MONGO_URI at the reserved test database.

## Architecture and data

React, React Router, Fetch, Recharts, Lucide and CSS run through Vite. Express 5 runs on Node.js, validates JSON, applies CORS and serves a REST API. Mongoose stores records in MongoDB. The browser refreshes the server summary after every mutation and filters the returned ledger locally. [API reference](docs/API.md) includes query parameters, request fields and error codes.

| Location | Responsibility |
|---|---|
| client/src/main.jsx, App.jsx | React startup, routes, loading and refresh |
| client/src/pages/ | Dashboard, Transactions, Debts and Budget |
| client/src/components/ | Forms, confirmations, filters, charts and histories |
| client/src/api.js, style.css | HTTP and responsive layout |
| server/server.js, app.js | dotenv, connection, routing and error responses |
| server/models/, validation.js | Schemas, indexes and input checks |
| server/routes/, controllers/ | HTTP endpoints and database operations |
| server/finance.js | All-time balances and monthly totals |
| shared.js | Currency conversion, dates and categories |
| tests/ | Vitest, Supertest and Chrome workflows |
| docs/, screenshots/ | Reference material, verification and demo images |

The [project guide](docs/PROJECT-EXPLANATION.md) traces an expense through React, Express and MongoDB, explains repayment handling and includes interview practice.

All three collections use ObjectId, createdAt and updatedAt. Transactions store amount, type, category, description and date. Debts store amount, type, person, description, date, optional dueDate, status and settlementDate. Budgets store amount with a unique compound index on year and month. Calendar dates use Indian local time and ISO date strings. Timestamps are instants.

Money enters the UI as rupees and is parsed as decimal digits into integer paise. Amounts remain in paise across the API and database. No running totals are persisted.

- Available = income − expenses − outstanding lent + outstanding borrowed.
- Expected = available + outstanding lent − outstanding borrowed.
- Remaining = monthly cap − actual expenses dated in that month.

Full repayment cancels the original cash movement. A conditional MongoDB update matches only outstanding debts, so a second settlement conflicts. Repayment activity is derived for display. No extra transaction is inserted.

## Verification and demo

With MongoDB running, execute these in order. Leave the development servers running for the Chrome check. Ports 5001 and 5174 must be free.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
```

Tests clear the three collections **only in balanceloop_test on 127.0.0.1**. Reserve that database for disposable fixtures. Do not run both suites concurrently. Chrome checks the normal dashboard read-only before switching to isolated servers and regenerating screenshots.

37 automated tests passed with zero failures. The Chrome workflow and production build passed. See the [verification report](docs/REPORT.md).

Actual Chrome captures use synthetic data. [Transactions](screenshots/transactions.png) · [Debts](screenshots/debts.png) · [Budget](screenshots/budget.png) · [Mobile dashboard](screenshots/mobile.png)

## Scope and limitations

Designed for one trusted local user and small ledgers. The summary reads full histories. There is no pagination, multi-user synchronization, authentication, bank or UPI integration, automatic import, payment processing, partial repayment, email or cloud deployment. Future transaction dates are rejected. The month selector changes monthly figures only.

## AI development experience

Codex assisted with implementation, readability improvements, testing and documentation.

I used the Frigga Labs CodeZero (Code0) VS Code extension (`frigga.code0` 2.3.5) with the authenticated Codex CLI as its provider. My [activity log](docs/CODE0-ACTIVITIES.md) describes the requests, findings and independent checks.

1. **Transaction validation.** CodeZero reported 16 rejected invalid backend inputs. I confirmed the app rejected negative, zero, blank and over-precision amounts. I kept the validators.
2. **Debt settlement.** CodeZero simulated duplicate settlements and confirmed the second attempt returned HTTP 409. I manually repeated the lending and borrowing workflow and confirmed cash returned to ₹8,000. No fix was needed.
3. **Monthly budgets.** CodeZero added a missing December-to-January regression test. I independently ran the finance suite in VS Code PowerShell. All 17 tests passed, including the new case.
