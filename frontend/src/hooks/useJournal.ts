import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createJournalEntry,
  deleteJournalEntry,
  fetchJournalEntries,
  fetchJournalEntry,
  fetchWorkTypes,
  updateJournalEntry,
} from "../api/journal";
import { getErrorMessage } from "../lib/errors";
import type { JournalEntryInput, ListParams } from "../types";

export const journalKeys = {
  all: ["journal-entries"] as const,
  list: (params: ListParams) => [...journalKeys.all, "list", params] as const,
  detail: (id: string) => [...journalKeys.all, "detail", id] as const,
};

export const workTypeKeys = {
  all: ["work-types"] as const,
};

export function useJournalEntries(params: ListParams) {
  return useQuery({
    queryKey: journalKeys.list(params),
    queryFn: () => fetchJournalEntries(params),
  });
}

export function useJournalEntry(id: string | null) {
  return useQuery({
    queryKey: journalKeys.detail(id ?? ""),
    queryFn: () => fetchJournalEntry(id!),
    enabled: Boolean(id),
  });
}

export function useWorkTypes() {
  return useQuery({
    queryKey: workTypeKeys.all,
    queryFn: fetchWorkTypes,
  });
}

export function useCreateJournalEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: JournalEntryInput) => createJournalEntry(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: journalKeys.all });
      toast.success("Запись добавлена");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Не удалось добавить запись"));
    },
  });
}

export function useUpdateJournalEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<JournalEntryInput>;
    }) => updateJournalEntry(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: journalKeys.all });
      toast.success("Запись обновлена");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Не удалось обновить запись"));
    },
  });
}

export function useDeleteJournalEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteJournalEntry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: journalKeys.all });
      toast.success("Запись удалена");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Не удалось удалить запись"));
    },
  });
}
