export type GeofenceCategory =
  | "delivery_zone"
  | "restricted_zone"
  | "toll_zone"
  | "customer_area";

export type GeofenceStatus = "active" | "inactive";

export type Coordinate = [number, number];

export interface CreateGeofenceDto {
  name: string;
  description?: string;
  coordinates: Coordinate[];
  category: GeofenceCategory;
}

export interface GeofenceResponse {
  id: string;
  name: string;
  status: GeofenceStatus;
  time_ns: string;
}

export interface GeofenceListItem {
  id: string;
  name: string;
  description: string | null;
  coordinates: Coordinate[];
  category: GeofenceCategory;
  created_at: string;
}

export interface GetGeofencesResponse {
  geofences: GeofenceListItem[];
  time_ns: string;
}