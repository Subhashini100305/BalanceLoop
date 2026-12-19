import React from "react";
import { PieChart, Pie } from "recharts";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  HandCoins,
  ArrowRight,
  Pencil,
  Trash2,
  Check,
  ReceiptText,
  ChartPie,
  Target,
} from "lucide-react";
import { money, today } from "../../shared";
import { Link } from "react-router-dom";
const colors = [
  "#078462",
  "#ffb454",
  "#7885df",
  "#ec796f",
  "#41b7bf",
  "#9974bd",
  "#ccd55a",
  "#91a6bd",
];
export function Overview({ data: d }) {
  return (
    <section className="overview">
      <article className="hero">
        <svg viewBox="0 0 420 240" aria-hidden="true">
          {Array.from({ length: 26 }, (_, i) => (
            <path
              key={i}
              d={`M ${150 + i * 6} 270 Q ${445 - i * 4} 170 ${326 + i * 5} ${75 - i * 3} T 500 -90`}
            />
          ))}
        </svg>
        <div className="line">
          <Wallet /> Available balance
        </div>
        <strong className={d.available < 0 ? "negative" : ""}>
          {money(d.available)}
        </strong>
        <div className="settled">
          After all debts settle <b>{money(d.expected)}</b>
        </div>
      </article>
      <div className="metrics">
        {[
          ["Total income", "income", ArrowDownLeft],
          ["Total expenses", "expenses", ArrowUpRight],
          ["Owed to you", "receivable", HandCoins],
          ["You owe", "payable", HandCoins],
        ].map(([label, key, Icon], i) => (
          <article key={key} className="metric">
            <span className={"badge " + (i % 2 ? "red" : "green")}>
              <Icon />
            </span>
            <div>
              {label}
              <b className={i % 2 ? "red" : "green"}>{money(d[key])}</b>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Actions({ row, kind, open }) {
  if (row.status === "settled") return null;
  return (
    <div className="line">
      {kind === "debts" && (
        <button className="outline" onClick={() => open(kind, row, "Settle")}>
          <Check />
          Settle
        </button>
      )}
      {[
        ["Edit", Pencil],
        ["Delete", Trash2],
      ].map(([action, Icon]) => (
        <button
          key={action}
          aria-label={action + " " + kind.slice(0, -1)}
          className="plain"
          onClick={() => open(kind, row, action)}
        >
          <Icon />
        </button>
      ))}
    </div>
  );
}
export function Budget({ data: d, open, full }) {
  const p = d.percent;
  return (
    <article>
      <div className="between">
        <h2>
          <Target /> Monthly budget
        </h2>
        {d.budget ? (
          full ? (
            <Actions row={d.budget} kind="budgets" open={open} />
          ) : (
            <Link to="/budget">
              Manage <ArrowRight />
            </Link>
          )
        ) : (
          <button
            className="outline"
            onClick={() => open("budgets", undefined, "Set")}
          >
            Set budget
          </button>
        )}
      </div>
      <div className="budget">
        <div className="between">
          <span>
            <strong>{money(d.spent)}</strong> spent
          </span>
          <b>{d.budget ? money(d.budget.amount) + " limit" : "No limit set"}</b>
        </div>
        <progress
          aria-label="Budget used"
          max="100"
          value={Math.min(p || 0, 100)}
          className={p >= 80 ? "warn" : ""}
        />
        {d.budget ? (
          <div className="between">
            <span>
              {money(Math.abs(d.remaining))}{" "}
              {p > 100 ? "over budget" : "remaining"}
            </span>
            <b>{Number(p.toFixed(2))}% used</b>
          </div>
        ) : (
          <span>Set a limit to track remaining funds.</span>
        )}
        {p >= 80 && (
          <p className="warning">
            {p > 100
              ? "Budget exceeded"
              : p === 100
                ? "Budget reached"
                : "Nearly at your limit"}
          </p>
        )}
      </div>
    </article>
  );
}
export function Breakdown({ data }) {
  const parts = Object.entries(data.breakdown)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], i) => ({ name, value, fill: colors[i] }));
  return (
    <article>
      <h2>
        <ChartPie /> Expenses by category
      </h2>
      <div className="chart">
        <div className="ring">
          <PieChart width={154} height={154}>
            <Pie
              data={parts.length ? parts : [{ value: 1, fill: "#e8efec" }]}
              dataKey="value"
              innerRadius={57}
              outerRadius={74}
              isAnimationActive={false}
            />
          </PieChart>
          <div>
            Total<b>{money(data.spent)}</b>
          </div>
        </div>
        <div className="legend">
          {parts.length
            ? parts.map((part) => (
                <div key={part.name} className="between">
                  <span>
                    <i style={{ background: part.fill }} />
                    {part.name}
                  </span>
                  <b>{money(part.value)}</b>
                </div>
              ))
            : "No expenses this month"}
        </div>
      </div>
    </article>
  );
}
export function Records({ rows, title, to, open }) {
  return (
    <article>
      <div className="between">
        <h2>
          {to === "/debts" ? <HandCoins /> : <ReceiptText />}
          {title}
        </h2>
        {to && (
          <Link to={to}>
            View all <ArrowRight />
          </Link>
        )}
      </div>
      {!rows.length && (
        <div className="empty">No {title.toLowerCase()} to show</div>
      )}
      {rows.map((r) => {
        const incoming =
          ["income", "borrowed"].includes(r.type) !== !!r.payment;
        const Icon = incoming ? ArrowDownLeft : ArrowUpRight;
        const tone = incoming ? "green" : "red";
        const settled = r.status === "settled";
        return (
          <div className="record" key={r._id + !!r.payment}>
            <span className={"badge " + tone}>
              <Icon />
            </span>
            <div className="detail">
              <b>{r.person || r.description || r.category}</b>
              <small>
                {r.payment
                  ? "Repayment " + (incoming ? "received" : "made")
                  : r.type + " · " + (r.category || r.status)}{" "}
                · {r.date}
              </small>
              {r.person && r.description && <small>{r.description}</small>}
              {!r.payment &&
                r.person &&
                (settled ? (
                  <small>Settled {r.settlementDate}</small>
                ) : (
                  r.dueDate && (
                    <small className={r.dueDate < today() ? "red" : ""}>
                      {r.dueDate < today() ? "Overdue" : "Due"} {r.dueDate}
                    </small>
                  )
                ))}
            </div>
            <b
              className={
                r.person && (open || to === "/debts")
                  ? settled
                    ? ""
                    : r.type === "lent"
                      ? "green"
                      : "red"
                  : tone
              }
            >
              {r.person && (open || to === "/debts")
                ? ""
                : incoming
                  ? "+"
                  : "−"}
              {money(r.amount)}
            </b>
            {open && (
              <Actions
                row={r}
                kind={r.person ? "debts" : "transactions"}
                open={open}
              />
            )}
          </div>
        );
      })}
    </article>
  );
}
