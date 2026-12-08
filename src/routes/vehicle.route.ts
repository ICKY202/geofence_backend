import { Router } from "express";
import { createVehicle, getVehicles } from "../controllers/vehicle.controller.ts";
import { validate } from "../middleware/validate.middleware.ts";
import { createVehicleSchema } from "../validators/vehicle.validator.ts";
import { getVehicleCurrentLocation, updateVehicleLocation } from "../controllers/vehicle-location.controller.ts";
import { updateVehicleLocationSchema } from "../validators/vehicles-location.validator.ts";

const router = Router();

router.post(
  "/",
  validate(createVehicleSchema),
  createVehicle
);
router.post("/location", validate(updateVehicleLocationSchema), updateVehicleLocation);
router.get("/location/:vehicleId", getVehicleCurrentLocation);

router.get("/", getVehicles);

export default router;