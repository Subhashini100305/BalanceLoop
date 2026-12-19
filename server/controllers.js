import { Transaction, Debt, Budget } from "./models.js";
import { summary } from "./finance.js";
import { period, filters, fail, validate } from "./validation.js";
import { today } from "../shared.js";
export async function dashboard(req, res) {
  const month = req.query.month ?? today().slice(0, 7);
  const filter = period(month);
  const [transactions, debts, budget] = await Promise.all([
    Transaction.find().sort({ date: -1, createdAt: -1 }),
    Debt.find().sort({ date: -1, createdAt: -1 }),
    Budget.findOne(filter),
  ]);
  res.json({
    ...summary(transactions, debts, budget, month),
    transactions,
    debts,
  });
}
export function controller(kind, Model) {
  async function change(req, res, action) {
    const filter = { _id: req.params.id };
    if (Model === Debt) filter.status = "outstanding";
    const update =
      action === "settle"
        ? { status: "settled", settlementDate: today() }
        : action === "edit"
          ? validate(kind, req.body)
          : null;
    const result = update
      ? await Model.findOneAndUpdate(filter, update, {
          returnDocument: "after",
          runValidators: true,
        })
      : await Model.findOneAndDelete(filter);
    if (!result) {
      if (Model === Debt && (await Model.exists({ _id: filter._id })))
        fail(409, "Settled debts are read-only");
      fail(404, "Record not found");
    }
    res.json(result);
  }
  return {
    list: async (req, res) =>
      res.json(
        await Model.find(filters(kind, req.query)).sort(
          kind === "budgets"
            ? { year: -1, month: -1 }
            : { date: -1, createdAt: -1 },
        ),
      ),
    get: async (req, res) =>
      res.json(
        (await Model.findById(req.params.id)) || fail(404, "Record not found"),
      ),
    create: async (req, res) =>
      res.status(201).json(await Model.create(validate(kind, req.body))),
    edit: (req, res) => change(req, res, "edit"),
    remove: (req, res) => change(req, res, "delete"),
    settle: (req, res) => change(req, res, "settle"),
  };
}
