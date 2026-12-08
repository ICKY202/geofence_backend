import { Router } from "express";
import { createGeofence, getGeofences } from "../controllers/geofence.controller.ts";
import { validate } from "../middleware/validate.middleware.ts";
import { createGeofenceSchema } from "../validators/geofence.validator.ts";
import { validateGeofenceQuery } from "../middleware/validate-guery.middleware.ts";

const router = Router();

router.post(
  "/",
  validate(createGeofenceSchema),
  createGeofence
);

router.get(
  "/",
  validateGeofenceQuery,
  getGeofences
);

export default router;