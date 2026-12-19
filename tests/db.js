import mongoose from "mongoose";
import { Transaction, Debt, Budget } from "../server/models.js";
export async function connect() {
  await mongoose.connect("mongodb://127.0.0.1:27017/balanceloop_test", {
    serverSelectionTimeoutMS: 4000,
  });
  await Budget.init();
}
export async function clean() {
  for (const model of [Transaction, Debt, Budget]) {
    if (model.db.name !== "balanceloop_test" || model.db.host !== "127.0.0.1")
      throw Error("Unsafe cleanup");
    await model.deleteMany({});
  }
}
