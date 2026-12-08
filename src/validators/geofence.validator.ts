import { z } from "zod";

const categories = [
  "delivery_zone",
  "restricted_zone",
  "toll_zone",
  "customer_area"
] as const;

export const createGeofenceSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),

  description: z.string().optional(),

  category: z.enum(categories),

  coordinates: z
    .array(
      z.tuple([
        z.number().min(-90).max(90),
        z.number().min(-180).max(180)
      ])
    )
    .min(4, "Polygon must contain at least 4 coordinates")
    .refine(
      (coordinates) => {
        const first = coordinates[0];
        const last = coordinates[coordinates.length - 1];

        return first[0] === last[0] && first[1] === last[1];
      },
      "Polygon must be closed: first and last coordinates must match"
    )
    .refine(
      (coordinates) => {
        const uniquePoints = new Set(
          coordinates.slice(0, -1).map(([lat, lng]) => `${lat},${lng}`)
        );

        return uniquePoints.size >= 3;
      },
      "Polygon must contain at least 3 unique points"
    )
});

export type CreateGeofenceInput = z.infer<
  typeof createGeofenceSchema
>;

export const getGeofencesSchema = z.object({
  category: z.enum(categories).optional()
});

export type GetGeofencesInput = z.infer<
  typeof getGeofencesSchema
>;