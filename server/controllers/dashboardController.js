import { Transaction, Debt, Budget } from "../models.js";
import { summary } from "../finance.js";
import { period } from "../validation.js";
import { today } from "../../shared.js";
export async function dashboard(req, res) {
  const month = req.query.month ?? today().slice(0, 7);
  const budgetFilter = period(month);
  const newestFirst = { date: -1, createdAt: -1 };
  const [transactions, debts, budget] = await Promise.all([
    Transaction.find().sort(newestFirst),
    Debt.find().sort(newestFirst),
    Budget.findOne(budgetFilter),
  ]);
  const totals = summary(transactions, debts, budget, month);
  res.json({ ...totals, transactions, debts });
}
