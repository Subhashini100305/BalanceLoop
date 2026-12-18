import React from "react";
import History from "../components/History";
export default function Debts({ debts, openDialog }) {
  return (
    <History
      kind="debts"
      title="Debts"
      subtitle="Manage loans and full repayments"
      records={debts}
      openDialog={openDialog}
    />
  );
}
