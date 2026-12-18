import { chromium } from "playwright-core";
import { createServer } from "vite";
import mongoose from "mongoose";
import assert from "node:assert/strict";
import { connect, clean } from "./db.js";
import { today } from "../shared.js";
process.env.CLIENT_URL = "http://localhost:5174";
process.env.VITE_API_URL = "http://127.0.0.1:5001/api";
const { app } = await import("../server/app.js");
let browser, api, vite, page;
try {
  await connect();
  await clean();
  api = app.listen(5001, "127.0.0.1");
  vite = await createServer({
    root: "client",
    cacheDir: "../node_modules/.vite-browser",
    server: { host: "localhost", port: 5174, strictPort: true },
  });
  await vite.listen();
  browser = await chromium.launch({ channel: "chrome", headless: true });
  page = await browser.newPage({ viewport: { width: 1400, height: 980 } });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const link = (name) => page.getByRole("link", { name, exact: true }).click();
  const field = (name) => page.locator('dialog [name="' + name + '"]');
  const see = (text) => page.getByText(text, { exact: true }).first().waitFor();
  async function snap(name) {
    await page.waitForTimeout(400);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({
      path: "screenshots/" + name + ".png",
      fullPage: true,
    });
  }
  async function save() {
    await click("Save");
    await page.locator("dialog").waitFor({ state: "detached" });
    await page.waitForTimeout(250);
  }
  await page.goto("http://localhost:5173");
  await see("Available balance");
  await page.goto("http://localhost:5174");
  await see("Available balance");
  await click("Add transaction");
  await field("amount").fill("0");
  await click("Save");
  await page.getByRole("alert").waitFor();
  await click("Cancel");
  for (const [type, category, description, amount] of [
    ["income", "Salary", "Monthly salary", "50000"],
    ["expense", "Bills", "Rent", "12000"],
    ["expense", "Transport", "Metro pass", "1200"],
    ["expense", "Food", "Groceries", "3800"],
    ["expense", "Shopping", "Desk lamp", "1000"],
  ]) {
    await click("Add transaction");
    await field("type").selectOption(type);
    await field("category").selectOption(category);
    await field("description").fill(description);
    await field("amount").fill(amount);
    await save();
  }
  await link("Transactions");
  await see("Desk lamp");
  await snap("transactions");
  const filter = (name) => page.locator('.filters [name="' + name + '"]');
  await filter("type").selectOption("expense");
  await filter("category").selectOption("Food");
  await filter("month").fill(today().slice(0, 7));
  await see("Groceries");
  assert.equal(await page.locator(".record").count(), 1);
  await filter("month").fill("2000-01");
  await see("No transaction history to show");
  await click("Clear");
  await page.getByPlaceholder("Search records…").fill("Desk");
  await click("Edit transaction");
  await field("amount").fill("1500");
  await save();
  await see("−₹1,500");
  await click("Delete transaction");
  await click("Delete");
  await see("No transaction history to show");
  await link("Debts");
  for (const [type, person, amount] of [
    ["lent", "Aarav", "3000"],
    ["borrowed", "Mira", "1500"],
    ["lent", "Dev", "500"],
  ]) {
    await click("Add debt");
    await field("type").selectOption(type);
    await field("person").fill(person);
    await field("amount").fill(amount);
    await field("dueDate").fill(today());
    await save();
  }
  await click("Settle");
  await page.locator("dialog").getByText("Settle", { exact: true }).click();
  await page.getByText("Settled " + today(), { exact: true }).waitFor();
  await snap("debts");
  await filter("status").selectOption("settled");
  await filter("type").selectOption("lent");
  await see("Dev");
  assert.equal(await page.locator(".record").count(), 1);
  assert.equal(await page.locator(".record button").count(), 0);
  await click("Clear");
  await filter("type").selectOption("borrowed");
  await see("Mira");
  assert.equal(await page.locator(".record").count(), 1);
  await click("Clear");
  await click("Edit debt");
  await field("dueDate").fill("");
  await save();
  await click("Add debt");
  await field("amount").fill("10");
  await field("person").fill("Temporary");
  await save();
  await see("Temporary");
  await click("Delete debt");
  await page.locator("dialog").getByText("Delete", { exact: true }).click();
  await page.getByText("Temporary").waitFor({ state: "detached" });
  await link("Budget");
  await click("Set budget");
  await field("amount").fill("20000");
  await save();
  await see("Nearly at your limit");
  await snap("budget");
  await link("Dashboard");
  await see("₹31,500");
  await page.reload();
  await see("₹31,500");
  await see("₹33,000");
  await snap("dashboard");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("mobile");
  await link("Budget");
  await click("Edit budget");
  await field("amount").fill("10000");
  await save();
  await see("Budget exceeded");
  await click("Delete budget");
  await click("Delete");
  await see("No limit set");
  await click("Set budget");
  await field("amount").fill("20000");
  await save();
  await see("Nearly at your limit");
  for (const name of ["Transactions", "Debts", "Budget"]) {
    await link(name);
    await page.waitForTimeout(350);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name,
    );
  }
  assert.deepEqual(errors, []);
  await page.route("**/api/dashboard/**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.abort();
  });
  await page.reload();
  await see("Loading your ledger…");
  await page.getByRole("alert").waitFor();
  await page.unrouteAll();
  await click("Retry");
  await see("Nearly at your limit");
  console.log("Browser workflow passed");
} catch (e) {
  console.error(
    e.message,
    await page
      ?.locator("body")
      .innerText()
      .catch(() => ""),
  );
  process.exitCode = 1;
} finally {
  await browser?.close();
  await vite?.close();
  api?.close();
  if (mongoose.connection.readyState === 1) await clean();
  await mongoose.disconnect();
}
