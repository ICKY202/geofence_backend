import pool from "../config/database.ts";
import {
  GetViolationHistoryQuery,
  ViolationHistoryItem,
} from "../types/violations.types.ts";

interface ViolationQueryResult {
  total_count: number;
  violations: Array<{
    id: string;
    vehicle_id: string;
    vehicle_number: string;
    geofence_id: string;
    geofence_name: string;
    event_type: "entry" | "exit";
    latitude: number | null;
    longitude: number | null;
    timestamp: string;
  }>;
}

export const getViolationHistory = async (
  filters: GetViolationHistoryQuery
): Promise<{
  violations: ViolationHistoryItem[];
  total_count: number;
}> => {
  const result = await pool.query<ViolationQueryResult>(
    `
    WITH filtered_events AS (
      SELECT
        event.id,
        event.vehicle_id,
        vehicle.vehicle_number,
        event.geofence_id,
        geofence.name AS geofence_name,
        LOWER(event.event_type) AS event_type,
        event.occurred_at,

        COALESCE(
          event.location,
          (
            SELECT location.location
            FROM vehicle_locations location
            WHERE location.vehicle_id = event.vehicle_id
              AND location.recorded_at <= event.occurred_at
            ORDER BY location.recorded_at DESC, location.id DESC
            LIMIT 1
          )
        ) AS event_location

      FROM geofence_events event

      INNER JOIN vehicles vehicle
        ON vehicle.id = event.vehicle_id

      INNER JOIN geofences geofence
        ON geofence.id = event.geofence_id

      WHERE
        ($1::VARCHAR IS NULL OR event.vehicle_id = $1)
        AND ($2::VARCHAR IS NULL OR event.geofence_id = $2)
        AND ($3::TIMESTAMPTZ IS NULL OR event.occurred_at >= $3)
        AND ($4::TIMESTAMPTZ IS NULL OR event.occurred_at <= $4)
    ),

    total AS (
      SELECT COUNT(*)::INTEGER AS total_count
      FROM filtered_events
    ),

    paginated AS (
      SELECT *
      FROM filtered_events
      ORDER BY occurred_at DESC, id DESC
      LIMIT $5
    )

    SELECT
      total.total_count,
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', 'viol_' || paginated.id,
              'vehicle_id', paginated.vehicle_id,
              'vehicle_number', paginated.vehicle_number,
              'geofence_id', paginated.geofence_id,
              'geofence_name', paginated.geofence_name,
              'event_type', paginated.event_type,
              'latitude', ST_Y(paginated.event_location),
              'longitude', ST_X(paginated.event_location),
              'timestamp', paginated.occurred_at
            )
            ORDER BY paginated.occurred_at DESC, paginated.id DESC
          )
          FROM paginated
        ),
        '[]'::json
      ) AS violations

    FROM total
    `,
    [
      filters.vehicle_id ?? null,
      filters.geofence_id ?? null,
      filters.start_date ?? null,
      filters.end_date ?? null,
      filters.limit,
    ]
  );

  const row = result.rows[0];

  return {
    violations: row.violations.map((violation) => ({
      ...violation,
      latitude:
        violation.latitude === null ? null : Number(violation.latitude),
      longitude:
        violation.longitude === null ? null : Number(violation.longitude),
      timestamp: new Date(violation.timestamp).toISOString(),
    })),
    total_count: row.total_count,
  };
};