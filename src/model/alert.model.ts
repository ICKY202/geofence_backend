import pool from "../config/database.ts";
import { ApiError } from "../utils/api-error.ts";
import {
  AlertListItem,
  ConfigureAlertDto,
  ConfigureAlertResponse,
  GetAlertsQuery,
} from "../types/alerts.types.ts";

export const configureAlert = async (
  data: ConfigureAlertDto
): Promise<ConfigureAlertResponse> => {
  // Check geofence
  console.log(data);
  const geofenceResult = await pool.query(
    `SELECT id FROM geofences WHERE id = $1`,
    [data.geofence_id]
  );

  if (geofenceResult.rowCount === 0) {
    throw new ApiError(404, "Geofence not found");
  }

  // Check vehicle only when vehicle_id is provided
  if (data.vehicle_id) {
    const vehicleResult = await pool.query(
      `SELECT id FROM vehicles WHERE id = $1`,
      [data.vehicle_id]
    );

    if (vehicleResult.rowCount === 0) {
      throw new ApiError(404, "Vehicle not found");
    }
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO geofence_alert_configs (
        geofence_id,
        vehicle_id,
        event_type,
        enabled
      )
      VALUES ($1, $2, $3, TRUE)
      RETURNING id, geofence_id, vehicle_id, event_type, enabled
      `,
      [
        data.geofence_id,
        data.vehicle_id ?? null,
        data.event_type,
      ]
    );

    const alert = result.rows[0];

    return {
      alert_id: `alert_${alert.id}`,
      geofence_id: alert.geofence_id,
      vehicle_id: alert.vehicle_id,
      event_type: alert.event_type,
      status: alert.enabled ? "active" : "inactive",
    };
  } catch (error: any) {
    if (error.code === "23505") {
      throw new ApiError(
        409,
        "An alert configuration with these settings already exists"
      );
    }

    throw error;
  }
};

export const getAlerts = async (
  filters: GetAlertsQuery
): Promise<AlertListItem[]> => {
  const result = await pool.query(
    `
    SELECT
      config.id,
      config.geofence_id,
      geofence.name AS geofence_name,
      config.vehicle_id,
      vehicle.vehicle_number,
      config.event_type,
      config.enabled,
      config.created_at
    FROM geofence_alert_configs config
    INNER JOIN geofences geofence
      ON geofence.id = config.geofence_id
    LEFT JOIN vehicles vehicle
      ON vehicle.id = config.vehicle_id
    WHERE
      ($1::VARCHAR IS NULL OR config.geofence_id = $1)
      AND (
        $2::VARCHAR IS NULL
        OR config.vehicle_id = $2
        OR config.vehicle_id IS NULL
      )
    ORDER BY config.created_at DESC, config.id DESC
    `,
    [
      filters.geofence_id ?? null,
      filters.vehicle_id ?? null,
    ]
  );

  return result.rows.map((row) => ({
    alert_id: `alert_${row.id}`,
    geofence_id: row.geofence_id,
    geofence_name: row.geofence_name,
    vehicle_id: row.vehicle_id,
    vehicle_number: row.vehicle_number,
    event_type: row.event_type,
    status: row.enabled ? "active" : "inactive",
    created_at: new Date(row.created_at).toISOString(),
  }));
};