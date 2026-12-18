# Local API

Base URL `http://localhost:5000/api`. Send JSON. Amounts are positive integer paise up to 999999999999. Calendar dates use YYYY-MM-DD in India. Record dates cannot be in the future. Descriptions are optional and limited to 200 characters.

| Path | Methods | Fields or result |
|---|---|---|
| /health | GET | ok boolean, 503 when disconnected |
| /dashboard/summary?month=2025-01 | GET | All-time income, expenses, available, expected, receivable, payable, transactions and debts. Selected month, budget, breakdown, spent, remaining and percent. Defaults to current month. |
| /transactions | GET, POST | type (income or expense), category, amount, description, date |
| /debts | GET, POST | type (lent or borrowed), person (1–70 characters), amount, description, date, optional dueDate on or after date |
| /budgets | GET, POST | year (1000–9999), month (1–12), amount |
| /transactions/:id, /debts/:id, /budgets/:id | GET, PUT, DELETE | Read, replace writable fields or delete by MongoDB ObjectId |
| /debts/:id/settle | PATCH | No body. Returns the newly settled debt. |

Every collection supports a month query (YYYY-MM). Transactions and debts accept literal case-insensitive search over description and category or person, plus type. Transactions accept category. Debts accept status (outstanding or settled). Combine filters with &.

### Request examples

- `GET /api/transactions?month=2025-01&type=expense&category=Food&search=lunch` returns matching January food expenses.
- `GET /api/debts?type=lent&status=outstanding` returns loans awaiting repayment.
- `GET /api/budgets?month=2025-01` returns zero or one record. A budget request body uses numeric month and year.

The React pages filter the summary records locally. The summary returns full histories regardless of month. When there is no budget, budget, remaining and percent are null. Spending and category totals still apply.

The routers in server/routes map requests to the corresponding handlers in server/controllers. The dashboard endpoint is registered directly in server/app.js. Settlement checks the ID and outstanding status in one database update. Concurrent requests for the same debt yield one success and a conflict. PUT and DELETE also reject settled debts.

Income categories are Salary, Allowance, Freelance, Gift and Other. Expense categories are Food, Transport, Shopping, Entertainment, Education, Bills, Health and Other.

Example POST to /transactions for ₹150.50

```json
{"type":"expense","amount":15050,"category":"Food","description":"Lunch","date":"2025-01-20"}
```

Successful creation returns 201. Other successes return 200 with the object, deleted record or list. Errors return an error string under the error key. Invalid fields or IDs return 400, missing records 404, duplicate budgets and locked debts 409, unexpected failures 500. Status and settlementDate are server-managed. Omit dueDate on PUT to clear it.
