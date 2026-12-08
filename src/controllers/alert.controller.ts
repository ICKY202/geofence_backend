import { Request, Response, NextFunction } from "express";
import { configureAlert as configureAlertService, getAlerts as getAlertsService } from "../services/alert.service.ts";
import { ConfigureAlertDto, GetAlertsQuery } from "../types/alerts.types.ts";

export const configureAlert = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const startTime = process.hrtime.bigint();

  try {
    const data = req.body as ConfigureAlertDto;

    const result = await configureAlertService(data);

    const timeNs = (
      process.hrtime.bigint() - startTime
    ).toString();

    res.status(201).json({
      ...result,
      time_ns: timeNs,
    });
  } catch (error) {
    next(error);
  }
};

export const getAlerts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const startTime = process.hrtime.bigint();

  try {
    const filters = res.locals.validatedQuery as GetAlertsQuery;

    const alerts = await getAlertsService(filters);

    const timeNs = (
      process.hrtime.bigint() - startTime
    ).toString();

    res.status(200).json({
      alerts,
      time_ns: timeNs,
    });
  } catch (error) {
    next(error);
  }
};