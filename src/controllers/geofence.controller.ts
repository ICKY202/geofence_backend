import type { Request, Response, NextFunction } from "express";
import * as GeofenceService from "../services/geofence.service.ts";
import { GetGeofencesInput } from "../validators/geofence.validator.ts";

export const createGeofence = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const geofence = await GeofenceService.createGeofence(
      req.body
    );

    res.status(201).json(geofence);
  } catch (error) {
    next(error);
  }
};

export const getGeofences = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const startTime = process.hrtime.bigint();

  try {
    const filters: GetGeofencesInput = {
      category:
        typeof req.query.category === "string"
          ? req.query.category as GetGeofencesInput["category"]
          : undefined
    };

    const geofences = await GeofenceService.getGeofences(filters);

    const timeNs = (
      process.hrtime.bigint() - startTime
    ).toString();

    res.status(200).json({
      geofences,
      time_ns: timeNs
    });

  } catch (error) {
    next(error);
  }
};