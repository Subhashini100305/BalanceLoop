import { beforeAll, beforeEach, afterAll, it, expect } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import { app } from "../server/app.js";
import { connect, clean } from "./db.js";
const api = request(app);
beforeAll(connect, 15000);
beforeEach(clean);
afterAll(async () => {
  await clean();
  await mongoose.disconnect();
});
const tx = "/api/transactions",
  db = "/api/debts",
  bg = "/api/budgets",
  dash = "/api/dashboard/summary?month=2025-01";
const t = {
  type: "expense",
  amount: 200000,
  category: "Food",
  description: "Lunch (1)",
  date: "2025-01-10",
};
const d = { type: "lent", person: "Alex", amount: 100000, date: t.date };
const b = { amount: 500000, year: 2025, month: 1 };
async function add(path, body) {
  return (await api.post(path).send(body).expect(201)).body;
}
it.each([
  [tx, t],
  [db, d],
  [bg, b],
])("CRUD %s", async (path, body) => {
  const row = await add(path, body),
    url = path + "/" + row._id;
  expect((await api.get(url).expect(200)).body).toMatchObject(body);
  expect((await api.get(path + "?month=2025-01")).body).toHaveLength(1);
  expect(
    (
      await api
        .put(url)
        .send({ ...body, amount: 150 })
        .expect(200)
    ).body.amount,
  ).toBe(150);
  await api.delete(url).expect(200);
  await api.get(url).expect(404);
});
it("rejects duplicate month", async () => {
  await add(bg, b);
  await api.post(bg).send(b).expect(409);
});
it.each(["lent", "borrowed"])(
  "atomic settlement and history %s",
  async (type) => {
    const row = await add(db, { ...d, type }),
      url = db + "/" + row._id;
    const results = await Promise.all([
      api.patch(url + "/settle"),
      api.patch(url + "/settle"),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    await api.put(url).send(d).expect(409);
    await api.delete(url).expect(409);
    expect(
      (await api.get(db + "?type=" + type + "&status=settled")).body[0]
        .settlementDate,
    ).toBeTruthy();
    expect((await api.get(dash)).body.available).toBe(0);
  },
);
it("recomputes totals after changes", async () => {
  await add(bg, b);
  const expense = await add(tx, t);
  await add(tx, { ...t, type: "income", amount: 1000000, category: "Salary" });
  await add(db, d);
  await add(db, { ...d, type: "borrowed", amount: 50000 });
  expect((await api.get(dash)).body).toMatchObject({
    available: 750000,
    expected: 800000,
    remaining: 300000,
    spent: 200000,
    breakdown: { Food: 200000 },
  });
  await api
    .put(tx + "/" + expense._id)
    .send({ ...t, amount: 1 })
    .expect(200);
  expect((await api.get(dash)).body.remaining).toBe(499999);
  await api.delete(tx + "/" + expense._id).expect(200);
  expect((await api.get(dash)).body.spent).toBe(0);
});
it("literal search and filters", async () => {
  await add(tx, t);
  expect(
    (
      await api.get(
        tx + "?search=lunch%20%28&type=expense&category=Food&month=2025-01",
      )
    ).body,
  ).toHaveLength(1);
  for (const q of [
    "type=income",
    "category=Bills",
    "month=2025-02",
    "search=coffee",
  ])
    expect((await api.get(tx + "?" + q)).body).toHaveLength(0);
});
it.each([
  { amount: 0 },
  { amount: -1 },
  { amount: 0.2 },
  { amount: "1" },
  { amount: 1e18 },
  { date: "2025-02-30" },
  { type: "bad" },
  { category: "Salary" },
])("invalid input %#", async (patch) => {
  await api
    .post(tx)
    .send({ ...t, ...patch })
    .expect(400);
});
it("rejects missing fields", async () => {
  await api.post(db).send({ amount: 1 }).expect(400);
});
it("invalid id", async () => {
  await api.get(tx + "/bad").expect(400);
});
it("invalid month", async () => {
  await api.get(dash + "0").expect(400);
});
it("health", async () => {
  await api.get("/api/health").expect(200, { ok: true });
});
