export interface GetViolationHistoryQuery {
  vehicle_id?: string;
  geofence_id?: string;
  start_date?: string;
  end_date?: string;
  limit: number;
}

export type ViolationEventType = "entry" | "exit";

export interface ViolationHistoryItem {
  id: string;
  vehicle_id: string;
  vehicle_number: string;
  geofence_id: string;
  geofence_name: string;
  event_type: ViolationEventType;
  latitude: number | null;
  longitude: number | null;
  timestamp: string;
}

export interface GetViolationHistoryResponse {
  violations: ViolationHistoryItem[];
  total_count: number;
}