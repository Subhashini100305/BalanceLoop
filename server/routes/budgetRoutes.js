import { Router } from "express";
import {
  listBudgets,
  getBudget,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../controllers/budgetController.js";
import { validateId } from "../validation.js";
const router = Router();
router.param("id", validateId);
router.get("/", listBudgets);
router.post("/", createBudget);
router.get("/:id", getBudget);
router.put("/:id", updateBudget);
router.delete("/:id", deleteBudget);

export default router;
