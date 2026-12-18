import { it, expect } from "vitest";
import { summary } from "../server/finance";
import { money, paise, validDate } from "../shared";
const income = { type: "income", amount: 1000000, date: "2025-01-01" };
const expense = {
  type: "expense",
  amount: 200000,
  date: "2025-01-31",
  category: "Food",
};
const lent = { type: "lent", amount: 100000, status: "outstanding" };
const borrowed = { type: "borrowed", amount: 50000, status: "outstanding" };
const paid = { ...lent, status: "settled" };
it.each([
  [[income], [], 10000, 0, 0],
  [[income, expense], [], 8000, 0, 0],
  [[income, expense], [lent], 7000, 1000, 0],
  [[income, expense], [lent, borrowed], 7500, 1000, 500],
  [[income, expense], [paid, borrowed], 8500, 0, 500],
  [[income, expense], [paid, { ...borrowed, status: "settled" }], 8000, 0, 0],
])("scenario step %#", (ts, ds, a, r, p) => {
  expect(summary(ts, ds, { amount: 300000 }, "2025-01")).toMatchObject({
    income: 1000000,
    expenses: ts.length === 1 ? 0 : 200000,
    available: a * 100,
    expected: ts.length === 1 ? 1000000 : 800000,
    receivable: r * 100,
    payable: p * 100,
    remaining: ts.length === 1 ? 300000 : 100000,
  });
});
it("handles month boundary and negative cash", () => {
  expect(
    summary(
      [expense, { ...expense, date: "2025-02-01", amount: 1 }],
      [lent],
      { amount: 1 },
      "2025-02",
    ),
  ).toMatchObject({ spent: 1, remaining: 0, percent: 100, available: -300001 });
});
it("keeps December and January budgets separate across years", () => {
  // Amounts are in paise. Each month has a ₹100 limit.
  const budget = { amount: 10000 };
  const transactions = [
    { ...expense, date: "2024-01-01", amount: 3000 }, // Earlier January
    { ...expense, date: "2024-12-31", amount: 8000 },
    { ...expense, date: "2025-01-01", amount: 12000 },
  ];

  const december = summary(transactions, [], budget, "2024-12");
  const january = summary(transactions, [], budget, "2025-01");

  // December has ₹20 left. January is ₹20 over budget.
  expect(december).toMatchObject({ spent: 8000, remaining: 2000, percent: 80 });
  expect(january).toMatchObject({ spent: 12000, remaining: -2000, percent: 120 });
});
it("preserves paise", () => expect(paise("0.10") + paise("0.20")).toBe(30));
it("formats Indian currency", () =>
  expect(money(-12345678)).toBe("-₹1,23,456.78"));
it.each(["0", "-1", "1.001", "1e3", "", "99999999999999999"])(
  "rejects form amount %s",
  (v) => expect(paise(v)).toBeNull(),
);
it("validates leap years", () => {
  expect(validDate("2024-02-29")).toBe(true);
  expect(validDate("2025-02-29")).toBe(false);
});
