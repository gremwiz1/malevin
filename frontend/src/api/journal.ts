import type {
  JournalEntry,
  JournalEntryInput,
  ListParams,
  WorkType,
} from "../types";
import { apiFetch } from "./client";

function buildQuery(params: ListParams): string {
  const search = new URLSearchParams();
  if (params.dateFrom) search.set("dateFrom", params.dateFrom);
  if (params.dateTo) search.set("dateTo", params.dateTo);
  if (params.sort) search.set("sort", params.sort);
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export function fetchJournalEntries(params: ListParams = {}) {
  return apiFetch<JournalEntry[]>(`/api/journal-entries${buildQuery(params)}`);
}

export function fetchJournalEntry(id: string) {
  return apiFetch<JournalEntry>(`/api/journal-entries/${id}`);
}

export function createJournalEntry(data: JournalEntryInput) {
  return apiFetch<JournalEntry>("/api/journal-entries", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateJournalEntry(
  id: string,
  data: Partial<JournalEntryInput>
) {
  return apiFetch<JournalEntry>(`/api/journal-entries/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteJournalEntry(id: string) {
  return apiFetch<void>(`/api/journal-entries/${id}`, {
    method: "DELETE",
  });
}

export function fetchWorkTypes() {
  return apiFetch<WorkType[]>("/api/work-types");
}
