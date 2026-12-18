import React from "react";
import { monthValid } from "../../../shared";
import ExpenseChart from "../components/ExpenseChart";
import BudgetProgress from "../components/BudgetProgress";

export function MonthlyOverview({
  data,
  setMonth,
  openDialog,
  editable = false,
}) {
  function changeMonth(event) {
    const value = event.target.value;
    if (monthValid(value)) setMonth(value);
  }
  return (
    <>
      <div className="between section">
        <h2>Monthly overview</h2>
        <input
          aria-label="Overview month"
          type="month"
          min="1000-01"
          max="9999-12"
          value={data.month}
          onChange={changeMonth}
        />
      </div>
      <div className="grid">
        <ExpenseChart data={data} />
        <BudgetProgress
          data={data}
          openDialog={openDialog}
          editable={editable}
        />
      </div>
    </>
  );
}
export default function Budget({ data, setMonth, openDialog }) {
  return (
    <>
      <div className="between heading">
        <div>
          <h1>Budget</h1>
          <span>Track your monthly spending limit</span>
        </div>
      </div>
      <MonthlyOverview
        data={data}
        setMonth={setMonth}
        openDialog={openDialog}
        editable
      />
    </>
  );
}
