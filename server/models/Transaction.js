import mongoose from "mongoose";
import { validAmount, validDate, categories } from "../../shared.js";

const transactionSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, validate: validAmount },
    date: { type: String, required: true, validate: validDate },
    description: { type: String, trim: true, maxlength: 200, default: "" },
    type: { type: String, required: true, enum: ["income", "expense"] },
    category: {
      type: String,
      required: true,
      enum: [...categories.income, ...categories.expense],
    },
  },
  { timestamps: true, versionKey: false },
);

export const Transaction = mongoose.model("Transaction", transactionSchema);
