import { randomUUID } from "crypto";
import * as VehicleModel from "../model/vehicle.model.ts";
import { CreateVehicleInput } from "../validators/vehicle.validator.ts";

export const createVehicle = async (
  data: CreateVehicleInput
) => {
  const id = `veh_${randomUUID()}`;

  return await VehicleModel.createVehicle(id, data);
};


export const getVehicles = async () => {
  return await VehicleModel.getVehicles();
};