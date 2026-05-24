import { z } from "zod";
import { isoDateSchema } from "./common.js";

export const journalEntryBodySchema = z.object({
  work_date: isoDateSchema,
  work_type_id: z.string().uuid("work_type_id must be a valid UUID"),
  volume: z.coerce.number().positive("Volume must be greater than 0"),
  unit: z.string().trim().min(1, "unit is required"),
  executor_name: z
    .string()
    .trim()
    .min(2, "executor_name must be at least 2 characters"),
});

export const journalEntryPatchSchema = journalEntryBodySchema.partial();

export const listQuerySchema = z
  .object({
    dateFrom: isoDateSchema.optional(),
    dateTo: isoDateSchema.optional(),
    sort: z.enum(["work_date:asc", "work_date:desc"]).optional(),
  })
  .refine(
    (data) => !data.dateFrom || !data.dateTo || data.dateFrom <= data.dateTo,
    {
      message: "dateTo must be greater than or equal to dateFrom",
      path: ["dateTo"],
    }
  );

export type JournalEntryBody = z.infer<typeof journalEntryBodySchema>;
export type JournalEntryPatch = z.infer<typeof journalEntryPatchSchema>;
