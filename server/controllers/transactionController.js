import { Transaction } from "../models/Transaction.js";
import { filters, fail, validateTransaction } from "../validation.js";

export async function listTransactions(req, res) {
  const query = filters("transactions", req.query);
  const transactions = await Transaction.find(query).sort({
    date: -1,
    createdAt: -1,
  });
  res.json(transactions);
}
export async function getTransaction(req, res) {
  const transaction = await Transaction.findById(req.params.id);
  if (!transaction) fail(404, "Record not found");
  res.json(transaction);
}
export async function createTransaction(req, res) {
  const fields = validateTransaction(req.body);
  const transaction = await Transaction.create(fields);
  res.status(201).json(transaction);
}
export async function updateTransaction(req, res) {
  const fields = validateTransaction(req.body);
  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id },
    fields,
    { returnDocument: "after", runValidators: true },
  );
  if (!transaction) fail(404, "Record not found");
  res.json(transaction);
}
export async function deleteTransaction(req, res) {
  const transaction = await Transaction.findOneAndDelete({
    _id: req.params.id,
  });
  if (!transaction) fail(404, "Record not found");
  res.json(transaction);
}
