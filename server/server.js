import dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config({ path: "server/.env", quiet: true });
const { app } = await import("./app.js");
const port = Number(process.env.PORT || 5000);
try {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/balanceloop",
    { serverSelectionTimeoutMS: 5000 },
  );
  await mongoose.model("Budget").init();
  app.listen(port, "127.0.0.1", () =>
    console.log("BalanceLoop API http://localhost:" + port),
  );
} catch (err) {
  console.error(
    "MongoDB startup failed. Check service, URI and indexes.",
    err.name,
  );
  process.exit(1);
}
