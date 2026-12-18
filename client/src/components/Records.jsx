import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  HandCoins,
  ArrowRight,
  Pencil,
  Trash2,
  Check,
  ReceiptText,
} from "lucide-react";
import { money, today } from "../../../shared";

export function Actions({ record, kind, openDialog }) {
  if (record.status === "settled") return null;
  const label = kind.slice(0, -1);
  return (
    <div className="line">
      {kind === "debts" && (
        <button
          className="outline"
          onClick={() => openDialog(kind, record, "Settle")}
        >
          <Check />
          Settle
        </button>
      )}
      <button
        aria-label={"Edit " + label}
        className="plain"
        onClick={() => openDialog(kind, record, "Edit")}
      >
        <Pencil />
      </button>
      <button
        aria-label={"Delete " + label}
        className="plain"
        onClick={() => openDialog(kind, record, "Delete")}
      >
        <Trash2 />
      </button>
    </div>
  );
}

function isMoneyIncoming(record) {
  if (record.payment) return record.type === "lent";
  return record.type === "income" || record.type === "borrowed";
}
function DebtDate({ record }) {
  if (!record.person || record.payment) return null;
  if (record.status === "settled")
    return <small>Settled {record.settlementDate}</small>;
  if (!record.dueDate) return null;
  if (record.dueDate < today())
    return <small className="red">Overdue {record.dueDate}</small>;
  return <small>Due {record.dueDate}</small>;
}

function RecordRow({ record, kind, openDialog }) {
  const incoming = isMoneyIncoming(record);
  const Icon = incoming ? ArrowDownLeft : ArrowUpRight;
  const directionColor = incoming ? "green" : "red";
  let amountColor = directionColor;
  let sign = incoming ? "+" : "−";
  let description = record.type + " · " + (record.category || record.status);
  if (record.payment)
    description = incoming ? "Repayment received" : "Repayment made";
  // Debt history shows the loan amount. Activity shows the cash movement.
  if (kind === "debts") {
    sign = "";
    amountColor = record.type === "lent" ? "green" : "red";
    if (record.status === "settled") amountColor = "";
  }
  return (
    <div className="record">
      <span className={"badge " + directionColor}>
        <Icon />
      </span>
      <div className="detail">
        <b>{record.person || record.description || record.category}</b>
        <small>
          {description} · {record.date}
        </small>
        {record.person && record.description && (
          <small>{record.description}</small>
        )}
        <DebtDate record={record} />
      </div>
      <b className={amountColor}>
        {sign}
        {money(record.amount)}
      </b>
      {openDialog && (
        <Actions record={record} kind={kind} openDialog={openDialog} />
      )}
    </div>
  );
}

export function Records({ rows, title, to, openDialog, kind }) {
  return (
    <article>
      <div className="between">
        <h2>
          {kind === "debts" ? <HandCoins /> : <ReceiptText />}
          {title}
        </h2>
        {to && (
          <Link to={to}>
            View all <ArrowRight />
          </Link>
        )}
      </div>
      {rows.length === 0 && (
        <div className="empty">No {title.toLowerCase()} to show</div>
      )}
      {rows.map((record) => (
        <RecordRow
          key={record.payment ? record._id + "-payment" : record._id}
          record={record}
          kind={kind}
          openDialog={openDialog}
        />
      ))}
    </article>
  );
}
