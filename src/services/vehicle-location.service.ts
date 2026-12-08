import * as VehicleLocationModel from "../model/vehicles-location.model.ts";
import { VehicleLocationResponse } from "../types/vehicles-location.type.ts";
import { UpdateVehicleLocationInput } from "../validators/vehicles-location.validator.ts";

export const updateVehicleLocation = async (
  data: UpdateVehicleLocationInput
) => {
  return await VehicleLocationModel.updateVehicleLocation(data);
};

export const getVehicleCurrentLocation = (
  vehicleId: string
): Promise<VehicleLocationResponse> => {
  return VehicleLocationModel.getVehicleCurrentLocation(vehicleId);
};