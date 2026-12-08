import { Request, Response, NextFunction } from "express";
import { getViolationHistory as getViolationHistoryService } from "../services/violation.service.ts";
import { GetViolationHistoryQuery } from "../types/violations.types.ts";

export const getViolationHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const startTime = process.hrtime.bigint();

  try {
    const filters = res.locals.validatedQuery as GetViolationHistoryQuery;

    const result = await getViolationHistoryService(filters);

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