import mongoose from "mongoose";
import { categories, validDate, validAmount } from "../shared.js";
const amount = { type: Number, required: true, validate: validAmount };
const date = { type: String, required: true, validate: validDate };
const record = {
  amount,
  date,
  description: { type: String, trim: true, maxlength: 200, default: "" },
};
const choice = (values) => ({ type: String, enum: values, required: true });
function model(name, fields) {
  const schema = new mongoose.Schema(fields, {
    timestamps: true,
    versionKey: false,
  });
  if (name === "Budget") schema.index({ year: 1, month: 1 }, { unique: true });
  return mongoose.model(name, schema);
}
export const Transaction = model("Transaction", {
  ...record,
  type: choice(Object.keys(categories)),
  category: choice(Object.values(categories).flat()),
});
export const Debt = model("Debt", {
  ...record,
  type: choice(["lent", "borrowed"]),
  person: { type: String, trim: true, required: true, maxlength: 70 },
  dueDate: { type: String, validate: (d) => d === null || validDate(d) },
  status: { ...choice(["outstanding", "settled"]), default: "outstanding" },
  settlementDate: { type: String, validate: validDate },
});
export const Budget = model("Budget", {
  amount,
  month: {
    type: Number,
    min: 1,
    max: 12,
    required: true,
    validate: Number.isInteger,
  },
  year: {
    type: Number,
    min: 1000,
    max: 9999,
    required: true,
    validate: Number.isInteger,
  },
});
