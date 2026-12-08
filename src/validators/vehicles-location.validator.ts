import { z } from "zod";

export const updateVehicleLocationSchema = z.object({
  vehicle_id: z
    .string()
    .trim()
    .min(1, "Vehicle ID is required"),

  latitude: z
    .number()
    .finite()
    .min(-90)
    .max(90),

  longitude: z
    .number()
    .finite()
    .min(-180)
    .max(180),

  timestamp: z
    .string()
    .datetime({ offset: true })
});

export type UpdateVehicleLocationInput = z.infer<
  typeof updateVehicleLocationSchema
>;