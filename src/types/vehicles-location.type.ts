export interface UpdateVehicleLocationDto {
  vehicle_id: string;
  latitude: number;
  longitude: number;
  timestamp: string;
}

export type GeofenceEventType = "ENTER" | "EXIT";

export interface CurrentGeofence {
  geofence_id: string;
  geofence_name: string;
  status: "inside";
}

export interface UpdateVehicleLocationResponse {
  vehicle_id: string;
  location_updated: boolean;
  current_geofences: CurrentGeofence[];
  time_ns: string;
}

export interface GeofenceTransition {
  geofence_id: string;
  geofence_name: string;
  event_type: GeofenceEventType;
}

export type GeofenceCategory =
  | "delivery_zone"
  | "restricted_zone"
  | "toll_zone"
  | "customer_area";

export interface CurrentLocation {
  latitude: number;
  longitude: number;
  timestamp: string;
}

export interface VehicleLocationResponse {
  vehicle_id: string;
  vehicle_number: string;
  current_location: CurrentLocation;
  current_geofences: CurrentGeofence[];
}