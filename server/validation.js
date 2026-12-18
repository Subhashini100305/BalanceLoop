import mongoose from "mongoose";
import {
  categories,
  validAmount,
  validDate,
  today,
  monthValid,
} from "../shared.js";
export function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}
export function validateId(req, res, next, id) {
  if (!mongoose.isObjectIdOrHexString(id)) fail(400, "Invalid ID");
  next();
}
export function period(monthText) {
  if (!monthValid(monthText)) fail(400, "Use YYYY-MM");
  const [year, month] = monthText.split("-");
  return { year: Number(year), month: Number(month) };
}
function validateAmount(body) {
  if (!validAmount(body?.amount))
    fail(400, "Enter a positive integer amount in paise within range");
}
export function validateBudget(body) {
  validateAmount(body);
  const { amount, year, month } = body;
  if (!Number.isInteger(year) || !Number.isInteger(month))
    fail(400, "Invalid input");
  period(year + "-" + String(month).padStart(2, "0"));
  return { amount, year, month };
}
function validateRecord(body) {
  validateAmount(body);
  const { amount, date, type, description = "" } = body;
  if (!validDate(date) || date > today())
    fail(400, "Enter a valid date up to today");
  if (typeof description !== "string" || description.length > 200)
    fail(400, "Invalid input");
  return { amount, date, type, description };
}
export function validateTransaction(body) {
  const record = validateRecord(body);
  const { type, category } = body;
  if (
    !["income", "expense"].includes(type) ||
    !categories[type].includes(category)
  )
    fail(400, "Choose a valid type and category");
  return { ...record, category };
}
export function validateDebt(body) {
  const record = validateRecord(body);
  const { type, person, dueDate } = body;
  if (
    !["borrowed", "lent"].includes(type) ||
    typeof person !== "string" ||
    !person.trim() ||
    person.length > 70
  )
    fail(400, "Enter a name and debt type");
  if (dueDate != null && (!validDate(dueDate) || dueDate < body.date))
    fail(400, "Due date must be on or after the loan date");
  // Only the settlement route may change status or settlementDate.
  return { ...record, person, dueDate: dueDate ?? null };
}
const allowedFilters = {
  transactions: {
    type: ["income", "expense"],
    category: [...categories.income, ...categories.expense],
  },
  debts: { type: ["lent", "borrowed"], status: ["outstanding", "settled"] },
  budgets: {},
};
export function filters(kind, query) {
  const filter = {};
  const allowed = allowedFilters[kind];
  for (const [key, value] of Object.entries(query)) {
    if (typeof value !== "string" || value.length > 200)
      fail(400, "Invalid input");
    if (key === "month") {
      const selected = period(value);
      if (kind === "budgets") Object.assign(filter, selected);
      else filter.date = new RegExp("^" + value + "-");
    } else if (key === "search" && kind !== "budgets") {
      // Treat punctuation in a search as literal text.
      const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(escaped, "i");
      filter.$or = [{ description: pattern }];
      if (kind === "debts") filter.$or.push({ person: pattern });
      else filter.$or.push({ category: pattern });
    } else {
      if (!Object.hasOwn(allowed, key) || !allowed[key].includes(value))
        fail(400, "Invalid filter");
      filter[key] = value;
    }
  }
  return filter;
}
