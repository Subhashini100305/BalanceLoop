import { Budget } from "../models/Budget.js";
import { filters, fail, validateBudget } from "../validation.js";

export async function listBudgets(req, res) {
  const query = filters("budgets", req.query);
  const budgets = await Budget.find(query).sort({ year: -1, month: -1 });
  res.json(budgets);
}
export async function getBudget(req, res) {
  const budget = await Budget.findById(req.params.id);
  if (!budget) fail(404, "Record not found");
  res.json(budget);
}
export async function createBudget(req, res) {
  const fields = validateBudget(req.body);
  const budget = await Budget.create(fields);
  res.status(201).json(budget);
}
export async function updateBudget(req, res) {
  const fields = validateBudget(req.body);
  const budget = await Budget.findOneAndUpdate({ _id: req.params.id }, fields, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!budget) fail(404, "Record not found");
  res.json(budget);
}
export async function deleteBudget(req, res) {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id });
  if (!budget) fail(404, "Record not found");
  res.json(budget);
}
