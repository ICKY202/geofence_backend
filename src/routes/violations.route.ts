import { Router } from "express";
import { getViolationHistory } from "../controllers/violations.controller.ts";
import { validateQuery } from "../middleware/validate-guery.middleware.ts";
import { getViolationHistorySchema } from "../validators/violations.validator.ts";

const router = Router();

router.get(
  "/history",
  validateQuery(getViolationHistorySchema),
  getViolationHistory
);

export default router;