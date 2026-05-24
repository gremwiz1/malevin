import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { ApiRequestError } from "../api/client";
import {
  useCreateJournalEntry,
  useJournalEntry,
  useUpdateJournalEntry,
  useWorkTypes,
} from "../hooks/useJournal";
import { entryFormSchema, type EntryFormValues } from "../schemas/entry-form";
import { Button, FieldError, Input, Label, Select } from "./ui";

type Props = {
  entryId: string | null;
  open: boolean;
  onClose: () => void;
};

const emptyDefaults: EntryFormValues = {
  work_date: new Date().toISOString().slice(0, 10),
  work_type_id: "",
  volume: 1,
  unit: "",
  executor_name: "",
};

export function EntryFormDialog({ entryId, open, onClose }: Props) {
  const isEdit = Boolean(entryId);
  const { data: entry, isLoading: entryLoading } = useJournalEntry(entryId);
  const { data: workTypes, isLoading: typesLoading } = useWorkTypes();
  const createMutation = useCreateJournalEntry();
  const updateMutation = useUpdateJournalEntry();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<EntryFormValues>({
    resolver: zodResolver(entryFormSchema),
    defaultValues: emptyDefaults,
  });

  const selectedWorkTypeId = watch("work_type_id");

  useEffect(() => {
    if (!open) return;

    if (isEdit && entry) {
      reset({
        work_date: entry.work_date,
        work_type_id: entry.work_type_id,
        volume: entry.volume,
        unit: entry.unit,
        executor_name: entry.executor_name,
      });
    } else if (!isEdit) {
      reset(emptyDefaults);
    }
  }, [open, isEdit, entry, reset]);

  useEffect(() => {
    if (!selectedWorkTypeId || !workTypes) return;
    const wt = workTypes.find((t) => t.id === selectedWorkTypeId);
    if (wt?.default_unit && !isEdit) {
      setValue("unit", wt.default_unit);
    }
  }, [selectedWorkTypeId, workTypes, setValue, isEdit]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (isEdit && entryId) {
        await updateMutation.mutateAsync({ id: entryId, data: values });
      } else {
        await createMutation.mutateAsync(values);
      }
      onClose();
    } catch (err) {
      if (err instanceof ApiRequestError && err.errors) {
        for (const e of err.errors) {
          const field = e.field as keyof EntryFormValues;
          if (field in emptyDefaults) {
            setError(field, { message: e.message });
          }
        }
      }
    }
  });

  if (!open) return null;

  const pending = createMutation.isPending || updateMutation.isPending;
  const loading = (isEdit && entryLoading) || typesLoading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
      >
        <h2 className="mb-4 text-lg font-semibold">
          {isEdit ? "Редактировать запись" : "Новая запись"}
        </h2>

        {loading ? (
          <p className="text-sm text-slate-500">Загрузка…</p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <Label>Дата выполнения</Label>
              <Input type="date" {...register("work_date")} />
              <FieldError message={errors.work_date?.message} />
            </div>

            <div>
              <Label>Вид работ</Label>
              <Select {...register("work_type_id")}>
                <option value="">Выберите вид работ</option>
                {workTypes?.map((wt) => (
                  <option key={wt.id} value={wt.id}>
                    {wt.name}
                  </option>
                ))}
              </Select>
              <FieldError message={errors.work_type_id?.message} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Объём</Label>
                <Input
                  type="number"
                  step="any"
                  min="0.001"
                  {...register("volume")}
                />
                <FieldError message={errors.volume?.message} />
              </div>
              <div>
                <Label>Единица</Label>
                <Input {...register("unit")} placeholder="м³, м², шт." />
                <FieldError message={errors.unit?.message} />
              </div>
            </div>

            <div>
              <Label>Исполнитель</Label>
              <Input {...register("executor_name")} placeholder="ФИО" />
              <FieldError message={errors.executor_name?.message} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" type="button" onClick={onClose}>
                Отмена
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Сохранение…" : "Сохранить"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
