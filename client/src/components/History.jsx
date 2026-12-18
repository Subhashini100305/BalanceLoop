import React, { useState } from "react";
import { Plus } from "lucide-react";
import { categories } from "../../../shared";
import { Records } from "./Records";
const allCategories = [
  ...new Set([...categories.income, ...categories.expense]),
];
const emptyFilters = {
  search: "",
  type: "",
  category: "",
  status: "",
  month: "",
};

export function matchesFilters(record, filters) {
  if (filters.type && record.type !== filters.type) return false;
  if (filters.category && record.category !== filters.category) return false;
  if (filters.status && record.status !== filters.status) return false;
  if (filters.month && !record.date.startsWith(filters.month)) return false;
  const text = [record.person, record.category, record.description].join(" ");
  return text.toLowerCase().includes(filters.search.toLowerCase());
}
export default function History({
  kind,
  title,
  subtitle,
  records,
  openDialog,
}) {
  const [filters, setFilters] = useState(emptyFilters);
  const isDebt = kind === "debts";
  const visibleRecords = records.filter((record) =>
    matchesFilters(record, filters),
  );
  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters({ ...filters, [name]: value });
  }
  return (
    <>
      <div className="between heading">
        <div>
          <h1>{title}</h1>
          <span>{subtitle}</span>
        </div>
        <button onClick={() => openDialog(kind)}>
          <Plus />
          Add {isDebt ? "debt" : "transaction"}
        </button>
      </div>
      <div className="filters">
        <input
          name="search"
          aria-label="search"
          placeholder="Search records…"
          value={filters.search}
          onChange={changeFilter}
        />
        <select
          name="type"
          aria-label="type"
          value={filters.type}
          onChange={changeFilter}
        >
          <option value="">All types</option>
          {isDebt ? (
            <>
              <option value="lent">Lent</option>
              <option value="borrowed">Borrowed</option>
            </>
          ) : (
            <>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </>
          )}
        </select>
        {isDebt ? (
          <select
            name="status"
            aria-label="status"
            value={filters.status}
            onChange={changeFilter}
          >
            <option value="">All statuses</option>
            <option value="outstanding">Outstanding</option>
            <option value="settled">Settled</option>
          </select>
        ) : (
          <select
            name="category"
            aria-label="category"
            value={filters.category}
            onChange={changeFilter}
          >
            <option value="">All categories</option>
            {allCategories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        )}
        <input
          name="month"
          aria-label="month"
          type="month"
          value={filters.month}
          onChange={changeFilter}
        />
        <button className="outline" onClick={() => setFilters(emptyFilters)}>
          Clear
        </button>
      </div>
      <Records
        rows={visibleRecords}
        title={isDebt ? "Debt history" : "Transaction history"}
        kind={kind}
        openDialog={openDialog}
      />
    </>
  );
}
