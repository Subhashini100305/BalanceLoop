import React, { useState } from "react";
import { today } from "../../../shared";
export default function DebtForm({ debt }) {
  const [date, setDate] = useState(debt.date || today());
  return (
    <>
      <label>
        Type
        <select name="type" defaultValue={debt.type || "lent"}>
          <option value="lent">Lent</option>
          <option value="borrowed">Borrowed</option>
        </select>
      </label>
      <label>
        Amount (₹)
        <input
          name="amount"
          inputMode="decimal"
          required
          placeholder="0.00"
          defaultValue={debt.amount ? debt.amount / 100 : ""}
        />
      </label>
      <label>
        Person
        <input
          name="person"
          required
          maxLength={70}
          defaultValue={debt.person}
        />
      </label>
      <label>
        Description
        <input
          name="description"
          maxLength={200}
          defaultValue={debt.description}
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
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </label>
      <label>
        Due date (optional)
        <input
          name="dueDate"
          type="date"
          min={date}
          max="9999-12-31"
          defaultValue={debt.dueDate || ""}
        />
      </label>
    </>
  );
}
