import React from "react";
import History from "../components/History";
export default function Transactions({ transactions, openDialog }) {
  return (
    <History
      kind="transactions"
      title="Transactions"
      subtitle="Manage income and expenses"
      records={transactions}
      openDialog={openDialog}
    />
  );
}
