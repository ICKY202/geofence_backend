import pool from "../config/database.ts";
import { CreateVehicleInput } from "../validators/vehicle.validator.ts";
import { ApiError } from "../utils/api-error.ts";
import { VehicleListItem } from "../types/vehicle.types.ts";

export const createVehicle = async (
  id: string,
  data: CreateVehicleInput
) => {
  const query = `
    INSERT INTO vehicles (
      id,
      vehicle_number,
      driver_name,
      vehicle_type,
      phone,
      status
    )
    VALUES ($1, $2, $3, $4, $5, 'active')
    RETURNING
      id,
      vehicle_number,
      status;
  `;

  try {
    const result = await pool.query(query, [
      id,
      data.vehicle_number,
      data.driver_name,
      data.vehicle_type,
      data.phone
    ]);

    return result.rows[0];

  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new ApiError(
        409,
        "Vehicle number already registered"
      );
    }

    throw error;
  }
};

export const getVehicles = async (): Promise<VehicleListItem[]> => {
  const query = `
    SELECT
      id,
      vehicle_number,
      driver_name,
      vehicle_type,
      phone,
      status,
      created_at
    FROM vehicles
    ORDER BY created_at DESC;
  `;

  const result = await pool.query(query);

  return result.rows.map((row) => ({
    id: row.id,
    vehicle_number: row.vehicle_number,
    driver_name: row.driver_name,
    vehicle_type: row.vehicle_type,
    phone: row.phone,
    status: row.status,
    created_at: new Date(row.created_at).toISOString()
  }));
};