import {
  categories,
  validAmount,
  validDate,
  today,
  monthValid,
} from "../shared.js";
export function fail(status, message) {
  throw Object.assign(Error(message), { status });
}
function check(ok, message = "Invalid input") {
  if (!ok) fail(400, message);
}
export function period(m) {
  check(monthValid(m), "Use YYYY-MM");
  const [year, month] = m.split("-").map(Number);
  return { year, month };
}
export function validate(kind, b) {
  check(
    b && validAmount(b.amount),
    "Enter a positive integer amount in paise within range",
  );
  const {
    amount,
    date,
    type,
    description = "",
    category,
    person,
    dueDate,
    year,
    month,
  } = b;
  if (kind === "budgets") {
    check(Number.isInteger(year) && Number.isInteger(month));
    period(year + "-" + String(month).padStart(2, "0"));
    return { amount, year, month };
  }
  check(validDate(date) && date <= today(), "Enter a valid date up to today");
  check(typeof description === "string" && description.length <= 200);
  const common = { amount, date, type, description };
  if (kind === "transactions") {
    check(
      ["income", "expense"].includes(type) &&
        categories[type].includes(category),
      "Choose a valid type and category",
    );
    return { ...common, category };
  }
  check(
    ["borrowed", "lent"].includes(type) &&
      typeof person === "string" &&
      person.trim() &&
      person.length <= 70,
    "Enter a name and debt type",
  );
  check(
    dueDate == null || (validDate(dueDate) && dueDate >= date),
    "Due date must be on or after the loan date",
  );
  return { ...common, person, dueDate: dueDate ?? null };
}
export function filters(kind, query) {
  const f = {};
  for (const [key, value] of Object.entries(query)) {
    check(typeof value === "string" && value.length <= 200);
    if (key === "month") {
      const p = period(value);
      if (kind === "budgets") Object.assign(f, p);
      else f.date = new RegExp("^" + value + "-");
    } else if (key === "search" && kind !== "budgets") {
      const pattern = new RegExp(
        value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );
      f.$or = ["description", kind === "debts" ? "person" : "category"].map(
        (k) => ({ [k]: pattern }),
      );
    } else {
      const allowed =
        kind === "transactions"
          ? {
              type: Object.keys(categories),
              category: Object.values(categories).flat(),
            }
          : kind === "debts"
            ? { type: ["lent", "borrowed"], status: ["outstanding", "settled"] }
            : {};
      check(
        Object.hasOwn(allowed, key) && allowed[key].includes(value),
        "Invalid filter",
      );
      f[key] = value;
    }
  }
  return f;
}
