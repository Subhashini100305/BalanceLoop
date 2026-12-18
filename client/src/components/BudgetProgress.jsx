import React from "react";
import { Link } from "react-router-dom";
import { Target, ArrowRight } from "lucide-react";
import { money } from "../../../shared";
import { Actions } from "./Records";

function budgetWarning(percent) {
  if (percent > 100) return "Budget exceeded";
  if (percent === 100) return "Budget reached";
  if (percent >= 80) return "Nearly at your limit";
  return "";
}
export default function BudgetProgress({ data, openDialog, editable }) {
  const { budget, spent, remaining, percent } = data;
  const warning = budgetWarning(percent);
  function budgetControls() {
    if (!budget)
      return (
        <button
          className="outline"
          onClick={() => openDialog("budgets", undefined, "Set")}
        >
          Set budget
        </button>
      );
    if (editable)
      return <Actions record={budget} kind="budgets" openDialog={openDialog} />;
    return (
      <Link to="/budget">
        Manage <ArrowRight />
      </Link>
    );
  }
  return (
    <article>
      <div className="between">
        <h2>
          <Target /> Monthly budget
        </h2>
        {budgetControls()}
      </div>
      <div className="budget">
        <div className="between">
          <span>
            <strong>{money(spent)}</strong> spent
          </span>
          <b>{budget ? money(budget.amount) + " limit" : "No limit set"}</b>
        </div>
        <progress
          aria-label="Budget used"
          max="100"
          value={Math.min(percent || 0, 100)}
          className={warning ? "warn" : ""}
        />
        {budget ? (
          <div className="between">
            <span>
              {money(Math.abs(remaining))}{" "}
              {percent > 100 ? "over budget" : "remaining"}
            </span>
            <b>{Number(percent.toFixed(2))}% used</b>
          </div>
        ) : (
          <span>Set a limit to track remaining funds.</span>
        )}
        {warning && <p className="warning">{warning}</p>}
      </div>
    </article>
  );
}
