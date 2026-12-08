import pool from "../config/database.ts";
import { GeofenceListItem } from "../types/geofence.types.ts";
import { ApiError } from "../utils/api-error.ts";
import { CreateGeofenceInput, GetGeofencesInput } from "../validators/geofence.validator.ts";

export const createGeofence = async (
  id: string,
  data: CreateGeofenceInput,
  timeNs: string
) => {
  // API coordinates: [latitude, longitude]
  // PostGIS coordinates: longitude latitude

  const points = data.coordinates
    .map(([latitude, longitude]) => `${longitude} ${latitude}`)
    .join(", ");

  const polygonWKT = `POLYGON((${points}))`;

  // Validate polygon topology using PostGIS
  const validation = await pool.query(
    `
      SELECT
        ST_IsValid(ST_GeomFromText($1, 4326)) AS is_valid,
        ST_IsValidReason(ST_GeomFromText($1, 4326)) AS reason
    `,
    [polygonWKT]
  );

  if (!validation.rows[0].is_valid) {
    throw new ApiError(
      400,
      `Invalid polygon: ${validation.rows[0].reason}`
    );
  }

  const query = `
    INSERT INTO geofences (
      id,
      name,
      description,
      coordinates,
      category,
      status
    )
    VALUES (
      $1,
      $2,
      $3,
      ST_GeomFromText($4, 4326),
      $5,
      'active'
    )
    RETURNING id, name, status;
  `;

  const result = await pool.query(query, [
    id,
    data.name,
    data.description ?? null,
    polygonWKT,
    data.category
  ]);

  return {
    ...result.rows[0],
    time_ns: timeNs
  };
};

export const getGeofences = async (
  filters: GetGeofencesInput
): Promise<GeofenceListItem[]> => {

  const query = `
    SELECT
      id,
      name,
      description,
      category,
      created_at,
      status,
      ST_AsGeoJSON(coordinates)::json AS geometry
    FROM geofences
    WHERE ($1::VARCHAR IS NULL OR category = $1)
    ORDER BY created_at DESC;
  `;

  const result = await pool.query(query, [
    filters.category ?? null
  ]);

  return result.rows.map((row) => {
    const geometry = row.geometry as {
      type: string;
      coordinates: number[][][];
    };
    
    const coordinates = geometry.coordinates[0].map(
      ([longitude, latitude]) => [latitude, longitude] as [number, number]
    );

    return {
      id: row.id,
      name: row.name,
      description: row.description,
      coordinates,
      status: row.status,
      category: row.category,
      created_at: new Date(row.created_at).toISOString()
    };
  });
};