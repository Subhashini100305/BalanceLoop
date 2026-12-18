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
export function monthValid(month) {
  return (
    typeof month === "string" && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month)
  );
}
export function validDate(date) {
  if (typeof date !== "string" || !/^[1-9]\d{3}-\d\d-\d\d$/.test(date))
    return false;
  if (!Number.isFinite(Date.parse(date))) return false;
  // Reject dates JavaScript rolls forward, such as February 30.
  return new Date(date).toISOString().slice(0, 10) === date;
}
export function today() {
  const indiaOffsetMs = 330 * 60 * 1000;
  return new Date(Date.now() + indiaOffsetMs).toISOString().slice(0, 10);
}
export function validAmount(amount) {
  return Number.isSafeInteger(amount) && amount > 0 && amount <= 999999999999;
}
export function paise(input) {
  if (!/^\d+(\.\d{1,2})?$/.test(input)) return null;
  // Join digits so 1.15 becomes 115 without floating-point multiplication.
  const [rupees, fraction = ""] = input.split(".");
  const amount = Number(rupees + fraction.padEnd(2, "0"));
  return validAmount(amount) ? amount : null;
}
export function money(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: amount % 100 ? 2 : 0,
  }).format(amount / 100);
}
