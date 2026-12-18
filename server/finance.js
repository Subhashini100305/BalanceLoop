export function summary(transactions, debts, budget, month) {
  let income = 0;
  let expenses = 0;
  let receivable = 0;
  let payable = 0;
  let spent = 0;
  const breakdown = {};
  for (const transaction of transactions) {
    const { type, amount, date, category } = transaction;
    if (type === "income") {
      income += amount;
      continue;
    }
    expenses += amount;
    if (date.startsWith(month)) {
      spent += amount;
      breakdown[category] = (breakdown[category] || 0) + amount;
    }
  }
  // A settled loan and its repayment cancel each other out.
  for (const debt of debts) {
    if (debt.status === "settled") continue;
    if (debt.type === "lent") receivable += debt.amount;
    else payable += debt.amount;
  }
  const expected = income - expenses;
  const available = expected - receivable + payable;
  const totals = [income, expenses, receivable, payable, available];
  if (!totals.every(Number.isSafeInteger))
    throw new Error("Total exceeds safe range");
  return {
    income,
    expenses,
    receivable,
    payable,
    expected,
    available,
    month,
    spent,
    breakdown,
    budget,
    remaining: budget ? budget.amount - spent : null,
    percent: budget ? (100 * spent) / budget.amount : null,
  };
}
