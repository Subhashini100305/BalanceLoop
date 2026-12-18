import { Debt } from "../models/Debt.js";
import { filters, fail, validateDebt } from "../validation.js";
import { today } from "../../shared.js";

export async function listDebts(req, res) {
  const query = filters("debts", req.query);
  const debts = await Debt.find(query).sort({ date: -1, createdAt: -1 });
  res.json(debts);
}
export async function getDebt(req, res) {
  const debt = await Debt.findById(req.params.id);
  if (!debt) fail(404, "Record not found");
  res.json(debt);
}
export async function createDebt(req, res) {
  const fields = validateDebt(req.body);
  const debt = await Debt.create(fields);
  res.status(201).json(debt);
}
export async function updateDebt(req, res) {
  const fields = validateDebt(req.body);
  const debt = await Debt.findOneAndUpdate(
    { _id: req.params.id, status: "outstanding" },
    fields,
    { returnDocument: "after", runValidators: true },
  );
  if (!debt) return explainDebtConflict(req.params.id);
  res.json(debt);
}
export async function deleteDebt(req, res) {
  const debt = await Debt.findOneAndDelete({
    _id: req.params.id,
    status: "outstanding",
  });
  if (!debt) return explainDebtConflict(req.params.id);
  res.json(debt);
}
export async function settleDebt(req, res) {
  // MongoDB checks the status and writes the repayment in one operation.
  const debt = await Debt.findOneAndUpdate(
    { _id: req.params.id, status: "outstanding" },
    { status: "settled", settlementDate: today() },
    { returnDocument: "after", runValidators: true },
  );
  if (!debt) return explainDebtConflict(req.params.id);
  res.json(debt);
}
async function explainDebtConflict(id) {
  if (await Debt.exists({ _id: id })) fail(409, "Settled debts are read-only");
  fail(404, "Record not found");
}
