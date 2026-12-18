# CodeZero activity log

I used the Frigga Labs CodeZero AI IDE extension for VS Code (`frigga.code0` version 2.3.5) with the authenticated Codex CLI as its AI provider for all three activities. The requests below summarize my prompts. The verification sections describe my own checks.

## Activity 1 — Transaction input validation

**Request.** Review creation and editing for negative or zero amounts, missing fields, invalid types or dates and whitespace-only required inputs. Identify the validators, explain the rules and suggest independent checks without changing files.

**CodeZero review.** CodeZero inspected TransactionForm.jsx, Editor.jsx and shared.js on the frontend. It reviewed validation.js, Transaction.js and transactionController.js and exercised the backend validators directly with Node.js. All 16 invalid inputs were rejected, including mismatched categories. Both creation and editing validate inputs. Amounts are stored as integer paise.

**Recommendation.** Keep the current implementation. The amount field accepts some invalid characters while typing, but submission rejects invalid values. If future code writes directly to MongoDB through Mongoose, consider adding schema checks for rules currently enforced by the validators.

**Independent verification.** I tried negative, zero and empty amounts and amounts with more than two decimal places in the app. The app rejected each one.

**Outcome.** All six requested cases were covered. The review found no critical issue and changed no files or database records.

## Activity 2 — Debt settlement

**Request.** Trace the effect of lending, borrowing and both repayments on cash, income and expenses. Check duplicate settlement using safe read-only tests and explain how to verify the results without changing files or existing records.

**CodeZero review.** CodeZero exercised the calculations in [finance.js](../server/finance.js) in memory. Income stayed at ₹10,000 and expenses at ₹2,000 throughout the loan steps.

| Action | Available balance |
|---|---:|
| Record income and expenses | ₹8,000 |
| Lend ₹1,000 | ₹7,000 |
| Borrow ₹500 | ₹7,500 |
| Receive ₹1,000 back | ₹8,500 |
| Repay ₹500 | ₹8,000 |

CodeZero inspected [settleDebt()](../server/controllers/debtController.js). Its atomic update only matches outstanding debts. An in-memory simulation using the controller returned HTTP 200 on first settlement and HTTP 409 on a repeat for both loan types. CodeZero inspected the [API concurrency test](../tests/api.test.js) without running it against MongoDB during this review.

**Independent verification.** I manually repeated the workflow in the app and confirmed that settling both debts restored the available balance to ₹8,000.

**Outcome.** All six behaviours worked as expected. CodeZero recommended keeping the implementation. Only full repayment is supported. The CodeZero review changed no files or database records.

## Activity 3 — Monthly budgets across the year boundary

**Request.** Inspect the budget logic and tests for month and year filtering, exclusion of income and debt activity, remaining funds and overspending. Add a simple isolated regression test if December-to-January coverage is missing. Explain and run it without changing working application logic or the normal database.

**CodeZero contribution.** Existing tests covered January to February within one year. CodeZero added 16 lines to [finance.test.js](../tests/finance.test.js) for `keeps December and January budgets separate across years`. With a ₹100 monthly cap, the test checks the following results.

| Month | Spending | Remaining | Usage |
|---|---:|---:|---:|
| December 2024 | ₹80 | ₹20 | 80% |
| January 2025 | ₹120 | −₹20 | 120% |

A ₹30 expense from January 2024 must stay out of January 2025. This catches filtering by month alone. After a temporary-directory permission issue, CodeZero used Vitest thread mode and reported 17 passing finance tests.

**Independent verification.** I ran this command in the VS Code PowerShell terminal.

```powershell
npm.cmd test -- tests/finance.test.js --pool=threads --no-cache --reporter=verbose
```

One test file passed. All 17 tests passed in 1.02 seconds, including the new year-boundary case.

**Outcome.** I retained the regression test and the existing calculation as recommended. No application logic or MongoDB records changed.
