import React, { useState } from "react";
import { categories, today } from "../../../shared";
export default function TransactionForm({ transaction }) {
  const [type, setType] = useState(transaction.type || "expense");
  return (
    <>
      <label>
        Type
        <select
          name="type"
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </label>
      <label>
        Amount (₹)
        <input
          name="amount"
          inputMode="decimal"
          required
          placeholder="0.00"
          defaultValue={transaction.amount ? transaction.amount / 100 : ""}
        />
      </label>
      <label>
        Category
        <select name="category" key={type} defaultValue={transaction.category}>
          {categories[type].map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        Description
        <input
          name="description"
          maxLength={200}
          defaultValue={transaction.description}
        />
      </label>
      <label>
        Date
        <input
          type="date"
          required
          min="1000-01-01"
          max={today()}
          name="date"
          defaultValue={transaction.date || today()}
        />
      </label>
    </>
  );
}
