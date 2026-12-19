# BalanceLoop verification report

## Environment and execution

Used the installed Windows Node.js 26.15.1, npm 11.21.3, Git 2.56.1, Chrome and running MongoDB Community service. The shell needed the installed Node and Git directories on its process-level PATH. No system settings were changed. npm installed 222 packages and initially reported zero vulnerabilities. Direct dependencies and exact resolved versions are in package.json and package-lock.json.

```powershell
git init -b main
npm.cmd install --no-fund
npm.cmd run dev
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
```

React runs at http://localhost:5173 and Express at http://localhost:5000. The normal database is balanceloop on 127.0.0.1 port 27017. Chrome verified that the normal dashboard loaded. All test writes used balanceloop_test with guarded cleanup.

## Results

| Check | Result |
|---|---|
| Vitest financial, date, formatting and input checks | 16 passed |
| Supertest with MongoDB | 20 passed |
| Automated test failures in final unit and API run | 0 |
| Production Vite build | Passed |
| Chrome workflow | Passed |

The required six-step ledger produced the following rupee balances.

| Operation | Available | Owed to user | User owes |
|---|---:|---:|---:|
| Income | 10,000 | 0 | 0 |
| Expense | 8,000 | 0 | 0 |
| Lend | 7,000 | 1,000 | 0 |
| Borrow | 7,500 | 1,000 | 500 |
| Receive repayment | 8,500 | 0 | 500 |
| Repay borrowing | 8,000 | 0 | 0 |

From the expense onward, expected cash remained ₹8,000, income ₹10,000 and expenses ₹2,000. Concurrent settlement attempts returned one success and one conflict for each direction. API coverage also included CRUD, filters, literal search, invalid inputs, budget uniqueness, summary refresh and settled record protection.

Chrome used a different synthetic ledger. It checked invalid amounts, income and expense entry, search, transaction changes, debt entry and settlement, spending warnings, dashboard refresh and recovery from an intentionally failed request. It verified ₹31,500 available and ₹33,000 expected after reload. Desktop and mobile viewport checks used 1400×980 and 390×844. No unexpected console or page errors occurred during normal workflows. Screenshots are in screenshots/.

## Corrections and limitations

- Optional due dates support clearing on edit. Debt history distinguishes receivables and payables from signed activity.
- A PowerShell edit corrupted UTF-8 punctuation. The Chrome assertion caught the incorrect expense sign. Restored UTF-8 before rerunning.
- Vite warned about a roughly 595 kB minified JavaScript bundle and React Router client directives. The build completed. Browser checks targeted the development server.
- Only Chrome was exercised. Mobile checks used viewport emulation. No real bank, payment or external service was involved.

## Applicant review

Review the staged files and screenshot fixtures. Complete the separate Code0 log and README with genuine evidence. Possible activities include reviewing keyboard focus in dialogs, adding a year-boundary budget test, checking overdue labels, reviewing the settlement race test and investigating chart bundle size. These are future suggestions only.

Rerun verification after changes, stage the completed documentation and any reviewed edits, create the initial commit, then create and push to the intended GitHub repository after review. Confirm the repository is readable before submitting its URL.
