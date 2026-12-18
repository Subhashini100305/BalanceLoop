# BalanceLoop implementation and verification

## Scope and recovery

Codex assisted with the refactor and verification. The original working source was saved locally in commit 4b15ada before editing. To inspect a separate copy without replacing current work, run `git archive --format=zip -o balanceloop-original.zip 4b15ada`. Keep the archive out of the submission. The checkpoint contains source and synthetic screenshots. It contains no database backup.

No dependencies were added or removed. No migration was needed. The app continues to use balanceloop at 127.0.0.1:27017. The normal dashboard was opened read-only during browser verification. All test writes used balanceloop_test.

## File changes

| Area | Changes |
|---|---|
| React | Added App.jsx, pages/{Dashboard,Transactions,Debts,Budget}.jsx and components/{Navbar,History,Records,Editor,TransactionForm,DebtForm,BudgetForm,BudgetProgress,ExpenseChart}.jsx under client/src. Replaced the old top-level Editor.jsx and Panels.jsx. Simplified main.jsx and style.css. |
| Express | Added server/routes/{transaction,debt,budget}Routes.js and server/controllers/{transaction,debt,budget,dashboard}Controller.js. Removed the generic server/controllers.js. Updated app.js and validation.js. |
| Data | Added server/models/{Transaction,Debt,Budget}.js. Kept server/models.js as a shared export. Clarified names in server/finance.js and shared.js. |
| Verification | Extended tests/browser.js. Preserved the original Vitest and Supertest cases and cleanup safeguards. Regenerated dashboard.png, mobile.png, transactions.png, debts.png and budget.png. |
| Documentation | Updated README.md, docs/API.md and this report. Added docs/PROJECT-EXPLANATION.md. |

The previous controller chose between editing, deleting and settling through a single action argument. Each route now points to a named function. The history filter checks one condition at a time. A repayment is incoming when the original loan was lent. The screen uses that rule directly. Cards have explicit colors and the balance card has a plain background.

## Commands and results

Used Windows with the installed Node.js, npm, MongoDB Community service and Chrome. The following commands ran from the project root. The first stayed open while the others ran sequentially.

```powershell
npm.cmd run dev
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
```

| Check | Result |
|---|---|
| Development servers | Vite at http://localhost:5173 and Express at http://localhost:5000. Health returned ok true. |
| Vitest financial, date, input and formatting checks | 17 passed |
| Supertest against MongoDB | 20 passed |
| Final unit and API total | 37 passed, 0 failed |
| Production build | Passed. Output in client/dist. |
| Chrome workflow | Passed with exit code 0, separate from the 37 tests |

The six-step scenario produced cash balances of ₹10,000, ₹8,000, ₹7,000, ₹7,500, ₹8,500 and ₹8,000. During the loan and repayment steps, income stayed ₹10,000 and expenses stayed ₹2,000. Simultaneous settlement attempts returned one 200 and one 409 for both lending and borrowing.

Chrome verified transaction entry, editing, deletion, search and combined filters. It checked loan entry, settlement, read-only history, debt editing and deletion. Budget checks covered creation, warnings, editing, exceeding the limit and deletion. The synthetic ledger showed ₹31,500 cash and ₹33,000 expected after reload. A simulated request failure exercised loading, error and retry states. No unexpected console or page errors were recorded during normal workflows.

The browser run checked desktop and narrow layouts at 1400×980 and 390×844. It used the Vite development server and Chrome viewport emulation. Physical devices and other browsers were not tested.

## Remaining notes

Vite warned about a 599.70 kB minified JavaScript bundle (183.45 kB gzip) and two React Router use-client directives. Neither blocked the build. No functional regression was observed in the checks.

The [CodeZero activity log](CODE0-ACTIVITIES.md) documents three activities, including the new year-boundary test. Rerun checks after further code edits. Commit the reviewed changes before publishing the repository and submitting its link.
