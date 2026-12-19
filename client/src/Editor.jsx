import React, { useState, useRef, useEffect } from "react";
import { categories, today, paise } from "../../shared.js";
import { api } from "./api";
import { X } from "lucide-react";
export function Options({ items }) {
  return items.map((x) => (
    <option key={x} value={x}>
      {x[0].toUpperCase() + x.slice(1)}
    </option>
  ));
}
export default function Editor({ config, month, close, done }) {
  const { kind, row = {}, action } = config;
  const debt = kind === "debts",
    budget = kind === "budgets",
    confirm = ["Delete", "Settle"].includes(action);
  const [type, setType] = useState(row.type || (debt ? "lent" : "expense"));
  const [date, setDate] = useState(row.date || today());
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  const title =
    action + " " + (budget ? "budget" : debt ? "debt" : "transaction");
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    let path = kind + (row._id ? "/" + row._id : "");
    let method = row._id ? "PUT" : "POST";
    if (action === "Delete") method = "DELETE";
    else if (action === "Settle") {
      method = "PATCH";
      path += "/settle";
    } else {
      fields.amount = paise(fields.amount);
      if (!fields.amount)
        return setError(
          "Enter ₹0.01 to ₹9,99,99,99,999.99 with at most two decimals.",
        );
      if (budget) {
        const [year, m] = month.split("-");
        Object.assign(fields, { year: +year, month: +m });
      } else if (debt) {
        if (!fields.person.trim()) return setError("Enter a name.");
        if (!fields.dueDate) delete fields.dueDate;
      }
    }
    setBusy(true);
    try {
      await api(path, method, confirm ? undefined : fields);
      done(
        action === "Delete"
          ? "Record deleted"
          : action === "Settle"
            ? "Debt settled"
            : "Changes saved",
      );
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <div className="between">
          <h2>{title}</h2>
          <button
            type="button"
            className="plain"
            disabled={busy}
            aria-label="Close"
            onClick={close}
          >
            <X />
          </button>
        </div>
        {confirm ? (
          <p>
            {action === "Delete"
              ? "Permanently delete this record?"
              : "Confirm full repayment for " +
                row.person +
                "? This debt will become read-only."}{" "}
            This cannot be undone.
          </p>
        ) : (
          <>
            {budget ? (
              <p>Monthly limit for {month}</p>
            ) : (
              <label>
                Type
                <select
                  name="type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <Options
                    items={debt ? ["lent", "borrowed"] : ["expense", "income"]}
                  />
                </select>
              </label>
            )}
            <label>
              Amount (₹)
              <input
                name="amount"
                inputMode="decimal"
                required
                placeholder="0.00"
                defaultValue={row.amount ? row.amount / 100 : ""}
              />
            </label>
            {!budget && (
              <>
                {debt ? (
                  <label>
                    Person
                    <input
                      name="person"
                      required
                      maxLength={70}
                      defaultValue={row.person}
                    />
                  </label>
                ) : (
                  <label>
                    Category
                    <select
                      key={type}
                      name="category"
                      defaultValue={row.category}
                    >
                      <Options items={categories[type]} />
                    </select>
                  </label>
                )}
                <label>
                  Description
                  <input
                    name="description"
                    maxLength={200}
                    defaultValue={row.description}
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
                    onChange={(e) => setDate(e.target.value)}
                  />
                </label>
                {debt && (
                  <label>
                    Due date (optional)
                    <input
                      name="dueDate"
                      type="date"
                      min={date}
                      max="9999-12-31"
                      defaultValue={row.dueDate}
                    />
                  </label>
                )}
              </>
            )}
          </>
        )}
        {error && <div role="alert">{error}</div>}
        <div className="end">
          <button
            className="outline"
            type="button"
            disabled={busy}
            onClick={close}
          >
            Cancel
          </button>
          <button
            disabled={busy}
            className={action === "Delete" ? "danger" : ""}
          >
            {busy ? "Saving…" : confirm ? action : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
