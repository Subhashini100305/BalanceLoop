import React from "react";
import { NavLink } from "react-router-dom";
import {
  Infinity as Loop,
  LayoutDashboard,
  ArrowLeftRight,
  HandCoins,
  Target,
} from "lucide-react";
export default function Navbar() {
  return (
    <header>
      <div className="wrap">
        <div className="brand">
          <Loop />
          BalanceLoop
        </div>
        <nav>
          <NavLink to="/">
            <LayoutDashboard />
            Dashboard
          </NavLink>
          <NavLink to="/transactions">
            <ArrowLeftRight />
            Transactions
          </NavLink>
          <NavLink to="/debts">
            <HandCoins />
            Debts
          </NavLink>
          <NavLink to="/budget">
            <Target />
            Budget
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
