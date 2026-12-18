import mongoose from "mongoose";
import { validAmount, validDate } from "../../shared.js";

const debtSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, validate: validAmount },
    date: { type: String, required: true, validate: validDate },
    description: { type: String, trim: true, maxlength: 200, default: "" },
    type: { type: String, required: true, enum: ["lent", "borrowed"] },
    person: { type: String, required: true, trim: true, maxlength: 70 },
    dueDate: {
      type: String,
      validate: (date) => date === null || validDate(date),
    },
    status: {
      type: String,
      required: true,
      enum: ["outstanding", "settled"],
      default: "outstanding",
    },
    settlementDate: { type: String, validate: validDate },
  },
  { timestamps: true, versionKey: false },
);

export const Debt = mongoose.model("Debt", debtSchema);
