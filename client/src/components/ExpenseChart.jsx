import React from "react";
import { ChartPie } from "lucide-react";
import { PieChart, Pie } from "recharts";
import { money } from "../../../shared";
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
export default function ExpenseChart({ data }) {
  const parts = [];
  for (const [name, value] of Object.entries(data.breakdown)) {
    parts.push({ name, value });
  }
  parts.sort((first, second) => second.value - first.value);
  parts.forEach((part, index) => {
    part.fill = colors[index];
  });
  const emptyRing = [{ value: 1, fill: "#e8efec" }];
  return (
    <article>
      <h2>
        <ChartPie /> Expenses by category
      </h2>
      <div className="chart">
        <div className="ring">
          <PieChart width={154} height={154}>
            <Pie
              data={parts.length ? parts : emptyRing}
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
          {parts.length === 0 && "No expenses this month"}
          {parts.map((part) => (
            <div key={part.name} className="between">
              <span>
                <i style={{ background: part.fill }} />
                {part.name}
              </span>
              <b>{money(part.value)}</b>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
