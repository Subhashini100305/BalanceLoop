import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { today } from "../../shared";
import { api } from "./api";
import Navbar from "./components/Navbar";
import Editor from "./components/Editor";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Debts from "./pages/Debts";
import Budget from "./pages/Budget";

export default function App() {
  const { pathname } = useLocation();
  const [month, setMonth] = useState(today().slice(0, 7));
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);
  function refresh() {
    setRefreshCount((count) => count + 1);
  }
  useEffect(() => {
    // Ignore an older request if the user changes page or month.
    let cancelled = false;
    async function loadDashboard() {
      setError("");
      try {
        const result = await api("dashboard/summary?month=" + month);
        if (!cancelled) setData(result);
      } catch (error) {
        if (!cancelled) setError(error.message);
      }
    }
    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [month, pathname, refreshCount]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [notice, refreshCount]);

  function openDialog(kind, record, action = "Add") {
    setDialog({ kind, record, action });
  }
  function handleSuccess(message) {
    setDialog(null);
    setNotice(message);
    refresh();
  }
  function renderPage() {
    if (error)
      return (
        <div role="alert">
          {error} <button onClick={refresh}>Retry</button>
        </div>
      );
    if (!data || data.month !== month)
      return <p role="status">Loading your ledger…</p>;
    return (
      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              data={data}
              setMonth={setMonth}
              openDialog={openDialog}
            />
          }
        />
        <Route
          path="/transactions"
          element={
            <Transactions
              transactions={data.transactions}
              openDialog={openDialog}
            />
          }
        />
        <Route
          path="/debts"
          element={<Debts debts={data.debts} openDialog={openDialog} />}
        />
        <Route
          path="/budget"
          element={
            <Budget data={data} setMonth={setMonth} openDialog={openDialog} />
          }
        />
        <Route
          path="*"
          element={
            <Dashboard
              data={data}
              setMonth={setMonth}
              openDialog={openDialog}
            />
          }
        />
      </Routes>
    );
  }
  return (
    <>
      <Navbar />
      <main className="wrap">
        {renderPage()}
        {notice && (
          <div className="toast" role="status">
            {notice}
          </div>
        )}
        {dialog && (
          <Editor
            dialog={dialog}
            month={month}
            close={() => setDialog(null)}
            onSuccess={handleSuccess}
          />
        )}
      </main>
    </>
  );
}
