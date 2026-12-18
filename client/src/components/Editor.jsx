import React, { useRef, useEffect, useState } from "react";
import { X } from "lucide-react";
import { api } from "../api";
import { paise } from "../../../shared";
import TransactionForm from "./TransactionForm";
import DebtForm from "./DebtForm";
import BudgetForm from "./BudgetForm";

const labels = {
  transactions: "transaction",
  debts: "debt",
  budgets: "budget",
};

function ConfirmDialog({ action, record }) {
  if (action === "Delete")
    return <p>Permanently delete this record? This cannot be undone.</p>;
  return (
    <p>
      Confirm full repayment for {record.person}? This debt will become
      read-only. This cannot be undone.
    </p>
  );
}

export default function Editor({ dialog, month, close, onSuccess }) {
  const { kind, record = {}, action } = dialog;
  const title = action + " " + labels[kind];
  const isConfirmation = action === "Delete" || action === "Settle";
  const dialogRef = useRef(null);
  const [error, setError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);
  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setSubmitting(true);
    try {
      if (action === "Delete") {
        await api(kind + "/" + record._id, "DELETE");
        onSuccess("Record deleted");
        return;
      }
      if (action === "Settle") {
        await api("debts/" + record._id + "/settle", "PATCH");
        onSuccess("Debt settled");
        return;
      }
      const fields = Object.fromEntries(new FormData(event.currentTarget));
      fields.amount = paise(fields.amount);
      if (!fields.amount)
        throw new Error(
          "Enter ₹0.01 to ₹9,99,99,99,999.99 with at most two decimals.",
        );
      if (kind === "budgets") {
        const [year, monthNumber] = month.split("-");
        fields.year = Number(year);
        fields.month = Number(monthNumber);
      }
      if (kind === "debts") {
        if (!fields.person.trim()) throw new Error("Enter a name.");
        if (!fields.dueDate) delete fields.dueDate;
      }
      if (record._id) await api(kind + "/" + record._id, "PUT", fields);
      else await api(kind, "POST", fields);
      onSuccess("Changes saved");
    } catch (error) {
      setError(error.message);
      setSubmitting(false);
    }
  }

  function renderFields() {
    if (isConfirmation)
      return <ConfirmDialog action={action} record={record} />;
    if (kind === "budgets") return <BudgetForm budget={record} month={month} />;
    if (kind === "debts") return <DebtForm debt={record} />;
    return <TransactionForm transaction={record} />;
  }
  const submitLabel = isConfirmation ? action : "Save";
  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!isSubmitting) close();
      }}
    >
      <form onSubmit={submit}>
        <div className="between">
          <h2>{title}</h2>
          <button
            type="button"
            className="plain"
            disabled={isSubmitting}
            aria-label="Close"
            onClick={close}
          >
            <X />
          </button>
        </div>
        {renderFields()}
        {error && <div role="alert">{error}</div>}
        <div className="end">
          <button
            className="outline"
            type="button"
            disabled={isSubmitting}
            onClick={close}
          >
            Cancel
          </button>
          <button
            disabled={isSubmitting}
            className={action === "Delete" ? "danger" : ""}
          >
            {isSubmitting ? "Saving…" : submitLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
