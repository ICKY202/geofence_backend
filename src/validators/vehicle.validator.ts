import { z } from "zod";

const vehicleTypes = [
  "truck",
  "car",
  "van",
  "motorcycle"
] as const;

export const createVehicleSchema = z.object({
  vehicle_number: z
    .string()
    .trim()
    .min(1, "Vehicle number is required")
    .max(50),

  driver_name: z
    .string()
    .trim()
    .min(1, "Driver name is required")
    .max(255),

  vehicle_type: z.enum(vehicleTypes),

  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .max(20)
    .regex(/^\+?[0-9]+$/, "Invalid phone number")
});

export type CreateVehicleInput = z.infer<
  typeof createVehicleSchema
>;