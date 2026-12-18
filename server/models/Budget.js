import mongoose from "mongoose";
import { validAmount } from "../../shared.js";

const budgetSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, validate: validAmount },
    year: {
      type: Number,
      required: true,
      min: 1000,
      max: 9999,
      validate: Number.isInteger,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
      validate: Number.isInteger,
    },
  },
  { timestamps: true, versionKey: false },
);
budgetSchema.index({ year: 1, month: 1 }, { unique: true });
export const Budget = mongoose.model("Budget", budgetSchema);
