import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DeleteConfirmDialog } from "./components/DeleteConfirmDialog";
import { EntryFormDialog } from "./components/EntryFormDialog";
import { JournalFilters } from "./components/JournalFilters";
import { JournalTable } from "./components/JournalTable";
import { Button, Card } from "./components/ui";
import { useJournalEntries } from "./hooks/useJournal";
import { getErrorMessage } from "./lib/errors";
import type { JournalEntry, ListParams } from "./types";

export default function App() {
  const [listParams, setListParams] = useState<ListParams>({
    sort: "work_date:desc",
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);

  const { data, isLoading, isError, error } = useJournalEntries(listParams);

  useEffect(() => {
    if (isError) {
      toast.error(getErrorMessage(error, "Не удалось загрузить записи"));
    }
  }, [isError, error]);

  const openCreate = () => {
    setEditingId(null);
    setFormOpen(true);
  };

  const openEdit = (id: string) => {
    setEditingId(id);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold">Журнал работ</h1>
            <p className="text-sm text-slate-500">
              Учёт выполненных работ на строительном объекте
            </p>
          </div>
          <Button
            type="button"
            className="w-full sm:w-auto"
            onClick={openCreate}
          >
            Добавить запись
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <Card>
          <div className="border-b border-slate-100 p-4">
            <JournalFilters params={listParams} onChange={setListParams} />
          </div>

          <div className="p-2">
            {isLoading && (
              <p className="py-12 text-center text-slate-500">Загрузка…</p>
            )}
            {isError && (
              <p className="py-12 text-center text-red-600">
                Ошибка загрузки:{" "}
                {getErrorMessage(error, "Не удалось загрузить записи")}
              </p>
            )}
            {!isLoading && !isError && data && (
              <JournalTable
                entries={data}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
              />
            )}
          </div>
        </Card>
      </main>

      <EntryFormDialog
        open={formOpen}
        entryId={editingId}
        onClose={closeForm}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        entryId={deleteTarget?.id ?? null}
        label={
          deleteTarget
            ? `${deleteTarget.work_type.name}, ${deleteTarget.volume} ${deleteTarget.unit} — ${deleteTarget.executor_name}`
            : ""
        }
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
