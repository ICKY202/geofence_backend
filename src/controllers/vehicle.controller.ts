import {
  Request,
  Response,
  NextFunction
} from "express";

import * as VehicleService from "../services/vehicle.service.ts";

export const createVehicle = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const startTime = process.hrtime.bigint();

  try {
    const vehicle = await VehicleService.createVehicle(req.body);

    const timeNs = (
      process.hrtime.bigint() - startTime
    ).toString();

    res.status(201).json({
      ...vehicle,
      time_ns: timeNs
    });

  } catch (error) {
    next(error);
  }
};

export const getVehicles = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const startTime = process.hrtime.bigint();

  try {
    const vehicles = await VehicleService.getVehicles();

    const timeNs = (
      process.hrtime.bigint() - startTime
    ).toString();

    res.status(200).json({
      vehicles,
      time_ns: timeNs
    });

  } catch (error) {
    next(error);
  }
};