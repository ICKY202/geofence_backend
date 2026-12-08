import { getViolationHistory as getViolationHistoryModel } from "../model/violations.model.ts";
import {
  GetViolationHistoryQuery,
  GetViolationHistoryResponse,
} from "../types/violations.types.ts";

export const getViolationHistory = (
  filters: GetViolationHistoryQuery
): Promise<GetViolationHistoryResponse> => {
  return getViolationHistoryModel(filters);
};