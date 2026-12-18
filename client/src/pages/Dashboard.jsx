import React from "react";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  HandCoins,
  Plus,
} from "lucide-react";
import { money } from "../../../shared";
import { Records } from "../components/Records";
import { MonthlyOverview } from "./Budget";

function Metric({ label, amount, color, icon: Icon }) {
  return (
    <article className="metric">
      <span className={"badge " + color}>
        <Icon />
      </span>
      <div>
        {label}
        <b className={color}>{money(amount)}</b>
      </div>
    </article>
  );
}

function recentActivity(transactions, debts) {
  const activity = [...transactions, ...debts];
  // Show repayments in the timeline without creating extra transactions.
  for (const debt of debts) {
    if (debt.settlementDate) {
      activity.push({
        ...debt,
        payment: true,
        date: debt.settlementDate,
        createdAt: debt.updatedAt,
      });
    }
  }
  activity.sort((first, second) => {
    if (first.date === second.date)
      return second.createdAt.localeCompare(first.createdAt);
    return second.date.localeCompare(first.date);
  });
  return activity.slice(0, 5);
}

export default function Dashboard({ data, setMonth, openDialog }) {
  const outstanding = data.debts.filter(
    (debt) => debt.status === "outstanding",
  );
  const activity = recentActivity(data.transactions, data.debts);
  return (
    <>
      <div className="between heading">
        <div>
          <h1>Dashboard</h1>
          <span>All-time balances in Indian rupees</span>
        </div>
        <button onClick={() => openDialog("transactions")}>
          <Plus />
          Add transaction
        </button>
      </div>
      <section className="overview">
        <article className="hero">
          <div className="line">
            <Wallet /> Available balance
          </div>
          <strong className={data.available < 0 ? "negative" : ""}>
            {money(data.available)}
          </strong>
          <div className="settled">
            After all debts settle <b>{money(data.expected)}</b>
          </div>
        </article>
        <div className="metrics">
          <Metric
            label="Total income"
            amount={data.income}
            color="green"
            icon={ArrowDownLeft}
          />
          <Metric
            label="Total expenses"
            amount={data.expenses}
            color="red"
            icon={ArrowUpRight}
          />
          <Metric
            label="Owed to you"
            amount={data.receivable}
            color="green"
            icon={HandCoins}
          />
          <Metric
            label="You owe"
            amount={data.payable}
            color="red"
            icon={HandCoins}
          />
        </div>
      </section>
      <MonthlyOverview
        data={data}
        setMonth={setMonth}
        openDialog={openDialog}
      />
      <div className="grid">
        <Records
          rows={activity}
          title="Recent activity"
          kind="activity"
          to="/transactions"
        />
        <Records
          rows={outstanding.slice(0, 5)}
          title="Outstanding debts"
          kind="debts"
          to="/debts"
        />
      </div>
    </>
  );
}
