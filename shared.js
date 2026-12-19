export const categories = {
  income: ["Salary", "Allowance", "Freelance", "Gift", "Other"],
  expense: [
    "Food",
    "Transport",
    "Shopping",
    "Entertainment",
    "Education",
    "Bills",
    "Health",
    "Other",
  ],
};
export const monthValid = (m) =>
  typeof m === "string" && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(m);
export function validDate(d) {
  return (
    typeof d === "string" &&
    /^[1-9]\d{3}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d
  );
}
export const today = () =>
  new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
export const validAmount = (n) =>
  Number.isSafeInteger(n) && n > 0 && n <= 999999999999;
export function paise(input) {
  if (!/^\d+(\.\d{1,2})?$/.test(input)) return null;
  const [r, p = ""] = input.split(".");
  const n = Number(r + p.padEnd(2, "0"));
  return validAmount(n) ? n : null;
}
export const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: n % 100 ? 2 : 0,
  }).format(n / 100);
