export type VehicleType =
  | "truck"
  | "car"
  | "van"
  | "motorcycle";

export type VehicleStatus = "active" | "inactive";

export interface CreateVehicleDto {
  vehicle_number: string;
  driver_name: string;
  vehicle_type: VehicleType;
  phone: string;
}

export interface VehicleResponse {
  id: string;
  vehicle_number: string;
  status: VehicleStatus;
  time_ns: string;
}

export interface VehicleListItem {
  id: string;
  vehicle_number: string;
  driver_name: string;
  vehicle_type: VehicleType;
  phone: string;
  status: VehicleStatus;
  created_at: string;
}

export interface GetVehiclesResponse {
  vehicles: VehicleListItem[];
  time_ns: string;
}