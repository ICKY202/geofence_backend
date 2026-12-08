import pool from "../config/database.ts";
import { ApiError } from "../utils/api-error.ts";
import { UpdateVehicleLocationInput } from "../validators/vehicles-location.validator.ts";
import {
  CurrentGeofence,
  GeofenceTransition,
  VehicleLocationResponse
} from "../types/vehicles-location.type.ts";

export const updateVehicleLocation = async (
  data: UpdateVehicleLocationInput
): Promise<{
  currentGeofences: CurrentGeofence[];
  transitions: GeofenceTransition[];
}> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Lock the vehicle row to serialize location updates
    const vehicleResult = await client.query(
      `
        SELECT id
        FROM vehicles
        WHERE id = $1 AND status = 'active'
        FOR UPDATE
      `,
      [data.vehicle_id]
    );

    if (vehicleResult.rowCount === 0) {
      throw new ApiError(404, "Vehicle not found or inactive");
    }

    // 2. Prevent older GPS updates from overwriting newer ones
    const latestResult = await client.query(
      `
        SELECT MAX(recorded_at) AS latest_timestamp
        FROM vehicle_locations
        WHERE vehicle_id = $1
      `,
      [data.vehicle_id]
    );

    const latestTimestamp = latestResult.rows[0].latest_timestamp;

    if (
      latestTimestamp &&
      new Date(data.timestamp).getTime() <
        new Date(latestTimestamp).getTime()
    ) {
      throw new ApiError(
        409,
        "Location timestamp is older than the latest recorded location"
      );
    }

    // 3. Store location history
    await client.query(
      `
        INSERT INTO vehicle_locations (
          vehicle_id,
          location,
          recorded_at
        )
        VALUES (
          $1,
          ST_SetSRID(ST_MakePoint($2, $3), 4326),
          $4
        )
      `,
      [
        data.vehicle_id,
        data.longitude,
        data.latitude,
        data.timestamp
      ]
    );

    // 4. Find all active geofences containing this location
    const currentResult = await client.query(
      `
        SELECT
          id AS geofence_id,
          name AS geofence_name
        FROM geofences
        WHERE status = 'active'
          AND ST_Covers(
            coordinates,
            ST_SetSRID(
              ST_MakePoint($1, $2),
              4326
            )
          )
      `,
      [data.longitude, data.latitude]
    );

    const currentGeofences: CurrentGeofence[] =
      currentResult.rows.map((row) => ({
        geofence_id: row.geofence_id,
        geofence_name: row.geofence_name,
        status: "inside"
      }));

    // 5. Retrieve previous geofence states
    const previousResult = await client.query(
      `
        SELECT
          s.geofence_id,
          g.name AS geofence_name
        FROM vehicle_geofence_states s
        JOIN geofences g
          ON g.id = s.geofence_id
        WHERE s.vehicle_id = $1
        FOR UPDATE OF s
      `,
      [data.vehicle_id]
    );

    const previousGeofences = new Map(
      previousResult.rows.map((row) => [
        row.geofence_id,
        row.geofence_name
      ])
    );

    const currentGeofenceIds = new Set(
      currentGeofences.map((g) => g.geofence_id)
    );

    const transitions: GeofenceTransition[] = [];

    // 6. Detect ENTER events
    for (const geofence of currentGeofences) {
      if (!previousGeofences.has(geofence.geofence_id)) {
        transitions.push({
          geofence_id: geofence.geofence_id,
          geofence_name: geofence.geofence_name,
          event_type: "ENTER"
        });

        await client.query(
          `
            INSERT INTO vehicle_geofence_states (
              vehicle_id,
              geofence_id,
              entered_at
            )
            VALUES ($1, $2, $3)
            ON CONFLICT (vehicle_id, geofence_id)
            DO NOTHING
          `,
          [
            data.vehicle_id,
            geofence.geofence_id,
            data.timestamp
          ]
        );
      }
    }

    // 7. Detect EXIT events
    for (const [geofenceId, geofenceName] of previousGeofences) {
      if (!currentGeofenceIds.has(geofenceId)) {
        transitions.push({
          geofence_id: geofenceId,
          geofence_name: geofenceName,
          event_type: "EXIT"
        });

        await client.query(
          `
            DELETE FROM vehicle_geofence_states
            WHERE vehicle_id = $1
              AND geofence_id = $2
          `,
          [data.vehicle_id, geofenceId]
        );
      }
    }

    // 8. Persist events and queue configured alerts
    for (const transition of transitions) {
      const eventResult = await client.query(
        ` 
        INSERT INTO geofence_events (
          vehicle_id,
          geofence_id,
          event_type,
          occurred_at,
          location
        )
        VALUES (
            $1,
            $2,
            $3,
            $4,
            ST_SetSRID(ST_MakePoint($5, $6), 4326)
        )
        RETURNING id;
        `,
        [
          data.vehicle_id,
          transition.geofence_id,
          transition.event_type,
          data.timestamp,
          data.longitude,
          data.latitude
        ]
      );

      const eventId = eventResult.rows[0].id;

      await client.query(
      `
        INSERT INTO alert_outbox (event_id, payload)
        SELECT $1, $2::jsonb
        WHERE EXISTS (
          SELECT 1
          FROM geofence_alert_configs config
          WHERE config.geofence_id = $3
            AND (
              config.vehicle_id IS NULL
              OR config.vehicle_id = $4
            )
            AND config.enabled = TRUE
            AND config.event_type IN (LOWER($5), 'both')
        )
        ON CONFLICT (event_id) DO NOTHING
      `,
        [
          eventId,
          JSON.stringify({
            vehicle_id: data.vehicle_id,
            geofence_id: transition.geofence_id,
            geofence_name: transition.geofence_name,
            event_type: transition.event_type,
            occurred_at: data.timestamp
          }),
          data.vehicle_id,
          transition.geofence_id,
          transition.event_type
        ]
      );
    }

    await client.query("COMMIT");

    return {
      currentGeofences,
      transitions
    };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};

export const getVehicleCurrentLocation = async (
  vehicleId: string
): Promise<VehicleLocationResponse> => {
  // 1. Check whether the vehicle exists
  const vehicleResult = await pool.query(
    `
    SELECT id, vehicle_number
    FROM vehicles
    WHERE id = $1
    `,
    [vehicleId]
  );

  if (vehicleResult.rowCount === 0) {
    throw new ApiError(404, "Vehicle not found");
  }

  const vehicle = vehicleResult.rows[0];

  // 2. Get the latest recorded location
  const locationResult = await pool.query(
    `
    SELECT
      ST_Y(location)::DOUBLE PRECISION AS latitude,
      ST_X(location)::DOUBLE PRECISION AS longitude,
      recorded_at
    FROM vehicle_locations
    WHERE vehicle_id = $1
    ORDER BY recorded_at DESC, id DESC
    LIMIT 1
    `,
    [vehicleId]
  );

  if (locationResult.rowCount === 0) {
    throw new ApiError(404, "No location found for this vehicle");
  }

  const location = locationResult.rows[0];

  // 3. Find active geofences containing the latest location
  const geofenceResult = await pool.query(
    `
    SELECT
      id AS geofence_id,
      name AS geofence_name,
      category
    FROM geofences
    WHERE status = 'active'
      AND ST_Covers(
        coordinates,
        ST_SetSRID(
          ST_MakePoint($1, $2),
          4326
        )
      )
    ORDER BY name
    `,
    [location.longitude, location.latitude]
  );

  const currentGeofences: CurrentGeofence[] = geofenceResult.rows;

  return {
    vehicle_id: vehicle.id,
    vehicle_number: vehicle.vehicle_number,
    current_location: {
      latitude: Number(location.latitude),
      longitude: Number(location.longitude),
      timestamp: new Date(location.recorded_at).toISOString(),
    },
    current_geofences: currentGeofences,
  };
};