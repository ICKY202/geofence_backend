import { configureAlert as configureAlertModel , getAlerts as getAlertsModel } from "../model/alert.model.ts";
import {
  AlertListItem,
  ConfigureAlertDto,
  ConfigureAlertResponse,
  GetAlertsQuery,
} from "../types/alerts.types.ts";

export const configureAlert = (
  data: ConfigureAlertDto
): Promise<ConfigureAlertResponse> => {
  return configureAlertModel(data);
};

export const getAlerts = (
  filters: GetAlertsQuery
): Promise<AlertListItem[]> => {
  return getAlertsModel(filters);
};