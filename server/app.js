import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { Transaction, Debt, Budget } from "./models.js";
import { dashboard, controller } from "./controllers.js";
import { fail } from "./validation.js";
export const app = express();
app.use(
  cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }),
  express.json({ limit: "16kb" }),
);
app.get("/api/health", (req, res) => {
  const ok = mongoose.connection.readyState === 1;
  res.status(ok ? 200 : 503).json({ ok });
});
app.get("/api/dashboard/summary", dashboard);
app.param("id", (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) fail(400, "Invalid ID");
  next();
});
for (const [kind, Model] of Object.entries({
  transactions: Transaction,
  debts: Debt,
  budgets: Budget,
})) {
  const path = "/api/" + kind;
  const c = controller(kind, Model);
  app.route(path).get(c.list).post(c.create);
  app
    .route(path + "/:id")
    .get(c.get)
    .put(c.edit)
    .delete(c.remove);
  if (Model === Debt) app.patch(path + "/:id/settle", c.settle);
}
app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, req, res, next) => {
  if (err.code === 11000)
    return res
      .status(409)
      .json({ error: "Budget already exists for this month" });
  if (err.name === "ValidationError" || err.type)
    return res.status(400).json({ error: "Invalid request data" });
  if ([400, 404, 409].includes(err.status))
    return res.status(err.status).json({ error: err.message });
  console.error(err.name);
  res.status(500).json({ error: "Server error. Check database connection." });
});
