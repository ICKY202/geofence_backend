import { randomUUID } from "crypto";
import * as GeofenceModel from "../model/geofence.model.ts";
import { CreateGeofenceInput, GetGeofencesInput } from "../validators/geofence.validator.ts";

export const createGeofence = async (
  data: CreateGeofenceInput
) => {
  const id = `geo_${randomUUID()}`;

  const timeNs = (
    BigInt(Date.now()) * 1_000_000n
  ).toString();

  return await GeofenceModel.createGeofence(
    id,
    data,
    timeNs
  );
};

export const getGeofences = async (
  filters: GetGeofencesInput
) => {
  return await GeofenceModel.getGeofences(filters);
};