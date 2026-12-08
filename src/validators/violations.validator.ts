import { z } from "zod";

export const getViolationHistorySchema = z
  .object({
    vehicle_id: z.string().trim().min(1).optional(),

    geofence_id: z.string().trim().min(1).optional(),

    start_date: z.string().datetime({ offset: true }).optional(),

    end_date: z.string().datetime({ offset: true }).optional(),

    limit: z.coerce.number().int().min(1).max(500).default(50),
  })
  .refine(
    (data) =>
      !data.start_date ||
      !data.end_date ||
      new Date(data.start_date) <= new Date(data.end_date),
    {
      message: "start_date must be before or equal to end_date",
      path: ["start_date"],
    }
  );