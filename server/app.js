import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import transactionRoutes from "./routes/transactionRoutes.js";
import debtRoutes from "./routes/debtRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import { dashboard } from "./controllers/dashboardController.js";

export const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "16kb" }));
app.get("/api/health", (req, res) => {
  const ok = mongoose.connection.readyState === 1;
  res.status(ok ? 200 : 503).json({ ok });
});
app.get("/api/dashboard/summary", dashboard);
app.use("/api/transactions", transactionRoutes);
app.use("/api/debts", debtRoutes);
app.use("/api/budgets", budgetRoutes);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Express sends errors thrown by async controllers here.
app.use((error, req, res, next) => {
  if (error.code === 11000)
    return res
      .status(409)
      .json({ error: "Budget already exists for this month" });
  if (error.name === "ValidationError" || error.type)
    return res.status(400).json({ error: "Invalid request data" });
  if ([400, 404, 409].includes(error.status))
    return res.status(error.status).json({ error: error.message });
  console.error(error.name);
  res.status(500).json({ error: "Server error. Check database connection." });
});
