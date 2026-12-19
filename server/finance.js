export function summary(transactions, debts, budget, month) {
  let income = 0,
    expenses = 0,
    receivable = 0,
    payable = 0,
    spent = 0;
  const breakdown = {};
  for (const t of transactions) {
    if (t.type === "income") income += t.amount;
    else {
      expenses += t.amount;
      if (t.date.startsWith(month)) {
        spent += t.amount;
        breakdown[t.category] = (breakdown[t.category] || 0) + t.amount;
      }
    }
  }
  // A settled loan and its full repayment cancel out. Only open loans affect cash.
  for (const d of debts) {
    if (d.status === "settled") continue;
    if (d.type === "lent") receivable += d.amount;
    else payable += d.amount;
  }
  const expected = income - expenses;
  const available = expected - receivable + payable;
  if (
    ![income, expenses, receivable, payable, available].every(
      Number.isSafeInteger,
    )
  )
    throw Error("Total exceeds safe range");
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
