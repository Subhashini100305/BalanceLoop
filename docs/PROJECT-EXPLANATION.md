# Understanding BalanceLoop

BalanceLoop is a single-user ledger. It answers two questions. How much cash is available today? How much would be available if every loan were settled?

## Start with one expense

Follow a ₹150.50 lunch through the application.

1. In Transactions, click **Add transaction**. The page asks App to open the editor. TransactionForm displays the fields.
2. Choose Expense and Food. The browser sends the form values to the editor's submit handler. Calling preventDefault keeps the browser on the page.
3. The paise function in shared.js splits the text into rupees and fractional digits. It joins 150 and 50 to make the integer 15050.
4. The api function calls fetch with POST /api/transactions. It sends JSON containing type, amount, category, description and date.
5. Express parses the JSON into req.body. The transaction router sends POST requests to createTransaction.
6. validateTransaction checks the input and returns allowed fields. Transaction.create checks the Mongoose schema and saves a document in MongoDB.
7. Express responds with status 201 and the saved document, including its new _id. React closes the editor, shows a success message and requests the summary again.
8. The server reads the ledger and calculates totals. Cash falls by ₹150.50. Only the month containing the lunch gets the additional spending.

If the entry disappears after reload, check the POST response and the following summary request in the browser Network tab. Check the selected month and filters before changing code.

## Project map

The browser runs React. Node.js runs Express. Only the server connects to MongoDB. The browser and server share small JavaScript functions from shared.js.

| File | What to look for |
|---|---|
| package.json and package-lock.json | Commands, dependencies and exact installed versions |
| client/index.html and client/src/main.jsx | The root HTML element, React startup and browser routing |
| client/src/App.jsx | Routes, selected month, loaded data, dialog, notifications and retry |
| client/src/api.js | The single place that sends HTTP requests and reads JSON |
| client/src/style.css | Shared layout, colors, controls and narrow-screen rules |
| components/Navbar.jsx | Links to the four pages |
| pages/Dashboard.jsx | Balance cards and the five newest activity entries |
| pages/Transactions.jsx and pages/Debts.jsx | Choose which records and actions to show in History |
| components/History.jsx | Search, month, type, category and status filters |
| components/Records.jsx | Row labels, cash direction, due dates and action buttons |
| pages/Budget.jsx | Month selector and monthly overview shared with Dashboard |
| components/ExpenseChart.jsx and BudgetProgress.jsx | Category chart, limit, remaining amount and warnings |
| components/Editor.jsx | Native dialog, confirmation, submit handler and errors |
| components/TransactionForm.jsx, DebtForm.jsx and BudgetForm.jsx | Fields specific to each record |
| shared.js | Categories, Indian dates, currency formatting and paise conversion |
| server/server.js | Loads configuration, connects to MongoDB and starts Express |
| server/app.js | Configures JSON, CORS, endpoints and error responses |
| server/routes/ | transactionRoutes, debtRoutes and budgetRoutes map methods to functions |
| server/controllers/ | transactionController, debtController and budgetController perform CRUD. dashboardController loads records and calls summary |
| server/models/ | Transaction.js, Debt.js and Budget.js describe documents |
| server/models.js | Exports all three models together for the dashboard and test cleanup |
| server/validation.js | Checks IDs, dates, amounts, request fields and query filters |
| server/finance.js | Computes totals from records without changing the database |

Paths beginning with components or pages are relative to client/src. Both .env.example files document optional local settings.

## React concepts in this project

A component is a function that returns UI. Props are inputs from its parent. For example, App passes transactions and openDialog to Transactions. The child can request a dialog by calling the function it received.

State stores values that change while the page is open. useState gives a value and a setter. Changing the transaction type updates the available categories. History keeps its filters locally, so typing a search does not write to MongoDB.

useEffect runs after rendering. App requests the summary when the page, month or refresh count changes. Its cleanup marks the previous request as cancelled so a late response cannot replace newer data. Another effect clears the notification timer. useRef lets Editor call showModal on the actual dialog element.

The form reads most fields with FormData when you click Save. Type and debt date need live updates because the category choices and earliest allowed due date depend on them.

## Routes, controllers and CRUD

Express matches the method and URL. A controller is the function that handles that request. Mongoose provides JavaScript methods for reading and writing MongoDB documents. A schema defines allowed fields and rules. MongoDB holds the records after the server stops.

| Operation | Transaction example | Database call |
|---|---|---|
| Create | POST /api/transactions | create |
| Read all | GET /api/transactions | find |
| Read one | GET /api/transactions/:id | findById |
| Update | PUT /api/transactions/:id | findOneAndUpdate |
| Delete | DELETE /api/transactions/:id | findOneAndDelete |

Replace :id with the document's _id. PUT sends the editable fields together. GET filters use req.query. The UI reads transactions and debts from GET /api/dashboard/summary and filters them locally. The collection endpoints also support direct API searches. See [API details](API.md).

The dashboard uses Promise.all to start three independent database reads together. It waits for transactions, debts and the selected budget before calculating the response.

## Money and dates

Amounts in requests and MongoDB are integer paise. ₹0.10 plus ₹0.20 is 10 + 20 = 30 paise. The money function converts to rupees for display. Never use a formatted string like ₹1,000 as an API amount.

The starting balance is zero. An opening balance can be entered as income. All-time totals and monthly spending have different time ranges. The selected month affects the chart and budget. Record dates use YYYY-MM-DD so the first seven characters identify the month. Today uses India's UTC+05:30 offset.

| Step | Cash in rupees | Owed to you | You owe | After settlement |
|---|---:|---:|---:|---:|
| Receive 10,000 | 10,000 | 0 | 0 | 10,000 |
| Spend 2,000 | 8,000 | 0 | 0 | 8,000 |
| Lend 1,000 | 7,000 | 1,000 | 0 | 8,000 |
| Borrow 500 | 7,500 | 1,000 | 500 | 8,000 |
| Receive 1,000 back | 8,500 | 0 | 500 | 8,000 |
| Repay 500 | 8,000 | 0 | 0 | 8,000 |

Expected balance equals income minus expenses. Cash available equals expected balance minus outstanding loans you made plus outstanding money you borrowed. Negative cash is allowed.

With a ₹2,500 limit and ₹2,000 of expenses in the same month, ₹500 remains and 80% is used. Loans and repayments never change that figure. Editing or deleting an expense changes the next calculation. A unique index on year and month prevents duplicate budgets.

## Why settlement happens once

PATCH /api/debts/:id/settle calls settleDebt. MongoDB looks for the ID **and** status outstanding in the same update. The first request changes the status and saves the settlement date. A competing request can no longer match. The controller checks whether the ID exists to distinguish a locked debt (409) from a missing debt (404).

Editing and deleting also require outstanding status. The server ignores client-supplied settlement fields during ordinary saves. A settled loan has zero net effect because its original transfer and repayment cancel. Dashboard creates a temporary repayment row for display. It never saves a second transaction.

## Validation and errors

The browser gives immediate feedback. The server repeats essential checks because an API client can bypass the form. Mongoose enforces schema rules on creation and update. Search text is escaped so punctuation is treated literally.

- 400 means invalid input, such as an impossible date or malformed ID.
- 404 means the requested record or route is missing.
- 409 means a conflict, such as a second budget for the same month.
- 500 means an unexpected server failure. The response hides internal details.
- The health endpoint returns 503 when MongoDB is disconnected.

Express forwards thrown controller errors to the final middleware in app.js. The Fetch helper checks response.ok and throws the API message. Editor displays save errors. App offers Retry when the summary fails.

## Testing and debugging

Run npm.cmd run dev in one terminal. Use a second terminal for npm.cmd test, npm.cmd run build and npm.cmd run test:browser, one at a time.

- tests/finance.test.js checks plain functions, including the six steps above.
- tests/api.test.js uses Supertest to send requests through Express and verifies real MongoDB results. Two simultaneous settlement requests must produce one 200 and one 409.
- tests/db.js guards cleanup by checking the database name and host. Keep balanceloop_test disposable. Never change it to the normal database.
- tests/browser.js drives Chrome. It reads the normal dashboard and switches to the isolated app for writes, screenshots and refresh checks.
- The production build checks that Vite can bundle the frontend. It does not prove that a payment is calculated correctly.

For a wrong total, reproduce the smallest example in finance.test.js first. For a missing button, inspect the record status and the Actions component. For a failed request, check the HTTP method, URL, JSON and response before tracing the matching controller.

## Interview practice

**Why use MongoDB?** The three record types fit small documents. Mongoose provides validation, and MongoDB supports the conditional update and unique index used here.

**Why store totals only in memory?** Recalculating from records keeps edits and deletions consistent. Reading every record is practical for a small personal ledger. A much larger system would need pagination and database aggregation.

**What is the difference between props and state?** Props come from the parent. State belongs to a component and changes through a setter. History receives records and owns the search filters.

**What is the difference between PUT and PATCH here?** PUT replaces editable record fields. PATCH performs the specific transition from outstanding to settled.

**Why can borrowing raise the balance without raising income?** You receive cash and owe the same amount back. Expected balance stays unchanged.

**Why is disabling the Settle button insufficient?** Two tabs can submit at once. The database condition protects the record even if the UI is bypassed.

**How would you add an expense category?** Add it to categories.expense in shared.js, check the chart palette, restart the API and test creation, filtering and the category total.

**How would you support multiple users?** Add authentication, associate every record with an owner, scope every read and write to that owner and include the owner in the budget index. The current app is for one trusted local user.

**How was AI used?** Codex assisted with development, refactoring, testing and documentation. Describe your own contributions and verification accurately.
