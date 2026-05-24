import { z } from "zod";

export const entryFormSchema = z.object({
  work_date: z.string().min(1, "Укажите дату"),
  work_type_id: z.string().min(1, "Выберите вид работ"),
  volume: z.coerce.number().positive("Объём должен быть больше 0"),
  unit: z.string().trim().min(1, "Укажите единицу измерения"),
  executor_name: z
    .string()
    .trim()
    .min(2, "ФИО исполнителя — минимум 2 символа"),
});

export type EntryFormValues = z.infer<typeof entryFormSchema>;
