import { Router } from "express";
import {
  listDebts,
  getDebt,
  createDebt,
  updateDebt,
  deleteDebt,
  settleDebt,
} from "../controllers/debtController.js";
import { validateId } from "../validation.js";
const router = Router();
router.param("id", validateId);
router.get("/", listDebts);
router.post("/", createDebt);
router.get("/:id", getDebt);
router.put("/:id", updateDebt);
router.delete("/:id", deleteDebt);
router.patch("/:id/settle", settleDebt);
export default router;
