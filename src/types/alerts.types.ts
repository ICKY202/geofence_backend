export type AlertEventType = "entry" | "exit" | "both";

export type AlertStatus = "active" | "inactive";

export interface ConfigureAlertDto {
  geofence_id: string;
  vehicle_id?: string;
  event_type: AlertEventType;
}

export interface ConfigureAlertResponse {
  alert_id: string;
  geofence_id: string;
  vehicle_id: string | null;
  event_type: AlertEventType;
  status: AlertStatus;
}

export interface GetAlertsQuery {
  geofence_id?: string;
  vehicle_id?: string;
}

export interface AlertListItem {
  alert_id: string;
  geofence_id: string;
  geofence_name: string;
  vehicle_id: string | null;
  vehicle_number: string | null;
  event_type: AlertEventType;
  status: AlertStatus;
  created_at: string;
}

export interface GetAlertsResponse {
  alerts: AlertListItem[];
}