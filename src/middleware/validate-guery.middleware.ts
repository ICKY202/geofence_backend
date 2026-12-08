import { Request, Response, NextFunction } from "express";
import { getGeofencesSchema } from "../validators/geofence.validator.ts";
import { ZodSchema } from "zod";

export const validateGeofenceQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const result = getGeofencesSchema.safeParse(req.query);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid query parameters",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });
    return;
  }

  next();
};

export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: result.error.issues,
      });
    }

    res.locals.validatedQuery = result.data;
    next();
  };
};