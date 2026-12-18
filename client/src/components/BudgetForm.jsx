import React from "react";
export default function BudgetForm({ budget, month }) {
  return (
    <>
      <p>Monthly limit for {month}</p>
      <label>
        Amount (₹)
        <input
          name="amount"
          inputMode="decimal"
          required
          placeholder="0.00"
          defaultValue={budget.amount ? budget.amount / 100 : ""}
        />
      </label>
    </>
  );
}
