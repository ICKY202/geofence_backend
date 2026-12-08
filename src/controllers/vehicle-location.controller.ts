import {
  Request,
  Response,
  NextFunction
} from "express";

import * as VehicleLocationService from "../services/vehicle-location.service.ts";

export const updateVehicleLocation = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const startTime = process.hrtime.bigint();

  try {
    const result =
      await VehicleLocationService.updateVehicleLocation(req.body);

    const timeNs = (
      process.hrtime.bigint() - startTime
    ).toString();

    res.status(200).json({
      vehicle_id: req.body.vehicle_id,
      location_updated: true,
      current_geofences: result.currentGeofences,
      time_ns: timeNs
    });

  } catch (error) {
    next(error);
  }
};

export const getVehicleCurrentLocation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const startTime = process.hrtime.bigint();

  try {
    const vehicle_id = Array.isArray(req.params.vehicleId)
      ? req.params.vehicleId[0]
      : req.params.vehicleId;
    console.log(req.params);
    if (!vehicle_id) {
      res.status(400).json({ error: "vehicle_id is required" });
      return;
    }

    const result =
      await VehicleLocationService.getVehicleCurrentLocation(vehicle_id);

    const timeNs = (
      process.hrtime.bigint() - startTime
    ).toString();

    res.status(200).json({
      ...result,
      time_ns: timeNs,
    });
  } catch (error) {
    next(error);
  }
};