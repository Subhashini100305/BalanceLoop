import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, NavLink, useLocation } from "react-router-dom";
import {
  Infinity as Loop,
  LayoutDashboard,
  ArrowLeftRight,
  HandCoins,
  Target,
  Plus,
} from "lucide-react";
import { today, categories, monthValid } from "../../shared";
import Editor, { Options } from "./Editor";
import { Budget, Overview, Breakdown, Records } from "./Panels";
import { api } from "./api";
import "./style.css";
const pages = [
  ["/", "Dashboard", LayoutDashboard],
  ["/transactions", "Transactions", ArrowLeftRight],
  ["/debts", "Debts", HandCoins],
  ["/budget", "Budget", Target],
];
function History({ kind, open, data }) {
  const [filters, set] = useState({});
  const debt = kind === "debts";
  const lists = debt
    ? { type: ["lent", "borrowed"], status: ["outstanding", "settled"] }
    : {
        type: ["income", "expense"],
        category: [...new Set(Object.values(categories).flat())],
      };
  const props = (k) => ({
    "aria-label": k,
    value: filters[k] || "",
    onChange: (e) => set({ ...filters, [k]: e.target.value }),
  });
  const rows = data[kind].filter((r) =>
    Object.entries(filters).every(
      ([k, v]) =>
        !v ||
        (k === "search"
          ? [r.person, r.category, r.description]
              .join(" ")
              .toLowerCase()
              .includes(v.toLowerCase())
          : k === "month"
            ? r.date.startsWith(v)
            : r[k] === v),
    ),
  );
  return (
    <>
      <div className="filters">
        <input placeholder="Search records…" {...props("search")} />
        {Object.entries(lists).map(([k, list]) => (
          <select key={k} {...props(k)}>
            <option value="">
              All{" "}
              {k === "type"
                ? "types"
                : k === "status"
                  ? "statuses"
                  : "categories"}
            </option>
            <Options items={list} />
          </select>
        ))}
        <input type="month" {...props("month")} />
        <button className="outline" onClick={() => set({})}>
          Clear
        </button>
      </div>
      <Records
        rows={rows}
        title={debt ? "Debt history" : "Transaction history"}
        open={open}
      />
    </>
  );
}
function App() {
  const { pathname } = useLocation();
  const [path, name] = pages.find((p) => p[0] === pathname) || pages[0];
  const home = path === "/",
    budget = path === "/budget",
    debt = path === "/debts";
  const [month, setMonth] = useState(today().slice(0, 7));
  const [data, setData] = useState(),
    [error, setError] = useState(""),
    [modal, setModal] = useState(),
    [notice, setNotice] = useState(""),
    [revision, reload] = useState(0);
  useEffect(() => {
    let live = true;
    setError("");
    api("dashboard/summary?month=" + month)
      .then((d) => {
        if (live) setData(d);
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
    };
  }, [month, revision, path]);
  useEffect(() => {
    const timer = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [notice, revision]);
  function open(kind, row, action = "Add") {
    setModal({ kind, row, action });
  }
  function done(msg) {
    setModal(null);
    setNotice(msg);
    reload((x) => x + 1);
  }
  const outstanding =
    data?.debts.filter((d) => d.status === "outstanding") || [];
  const activity = data
    ? [
        ...data.transactions,
        ...data.debts,
        ...data.debts
          .filter((d) => d.settlementDate)
          .map((d) => ({
            ...d,
            payment: true,
            date: d.settlementDate,
            createdAt: d.updatedAt,
          })),
      ].sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          b.createdAt.localeCompare(a.createdAt),
      )
    : [];
  return (
    <>
      <header>
        <div className="wrap">
          <div className="brand">
            <Loop />
            BalanceLoop
          </div>
          <nav>
            {pages.map(([url, label, Icon]) => (
              <NavLink to={url} key={url}>
                <Icon />
                {label}
              </NavLink>
            ))}
          </nav>
          <span className="avatar">INR</span>
        </div>
      </header>
      <main className="wrap">
        <div className="between heading">
          <div>
            <h1>{name}</h1>
            <span>
              {home
                ? "All-time balances in Indian rupees"
                : budget
                  ? "Track your monthly spending limit"
                  : debt
                    ? "Manage loans and full repayments"
                    : "Manage income and expenses"}
            </span>
          </div>
          {!budget && (
            <button onClick={() => open(debt ? "debts" : "transactions")}>
              <Plus /> Add {debt ? "debt" : "transaction"}
            </button>
          )}
        </div>
        {error ? (
          <div role="alert">
            {error} <button onClick={() => reload((x) => x + 1)}>Retry</button>
          </div>
        ) : !data || data.month !== month ? (
          <p role="status">Loading your ledger…</p>
        ) : (
          <>
            {home && <Overview data={data} />}
            {home || budget ? (
              <>
                <div className="between section">
                  <h2>Monthly overview</h2>
                  <input
                    aria-label="Overview month"
                    type="month"
                    min="1000-01"
                    max="9999-12"
                    value={month}
                    onChange={(e) => {
                      if (monthValid(e.target.value)) setMonth(e.target.value);
                    }}
                  />
                </div>
                <div className="grid">
                  <Breakdown data={data} />
                  <Budget data={data} open={open} full={budget} />
                </div>
                {home && (
                  <div className="grid">
                    <Records
                      rows={activity.slice(0, 5)}
                      title="Recent activity"
                      to="/transactions"
                    />
                    <Records
                      rows={outstanding.slice(0, 5)}
                      title="Outstanding debts"
                      to="/debts"
                    />
                  </div>
                )}
              </>
            ) : (
              <History
                key={path}
                data={data}
                open={open}
                kind={path.slice(1)}
              />
            )}
          </>
        )}
        {notice && (
          <div className="toast" role="status">
            {notice}
          </div>
        )}
        {modal && (
          <Editor
            config={modal}
            month={month}
            close={() => setModal(null)}
            done={done}
          />
        )}
      </main>
    </>
  );
}
createRoot(document.querySelector("#root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
