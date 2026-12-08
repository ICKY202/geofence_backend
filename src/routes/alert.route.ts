import { Router } from "express";
import { configureAlert, getAlerts } from "../controllers/alert.controller.ts";
import { validate } from "../middleware/validate.middleware.ts";
import { configureAlertSchema, getAlertsQuerySchema } from "../validators/alert.validator.ts";
import { validateQuery } from "../middleware/validate-guery.middleware.ts";

const router = Router();

router.post(
  "/configure",
  validate(configureAlertSchema),
  configureAlert
);

router.get(
  "/",
  validateQuery(getAlertsQuerySchema),
  getAlerts
);

export default router;