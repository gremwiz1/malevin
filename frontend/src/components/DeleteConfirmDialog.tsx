import { useDeleteJournalEntry } from "../hooks/useJournal";
import { Button } from "./ui";

type Props = {
  entryId: string | null;
  label: string;
  open: boolean;
  onClose: () => void;
};

export function DeleteConfirmDialog({ entryId, label, open, onClose }: Props) {
  const deleteMutation = useDeleteJournalEntry();

  if (!open || !entryId) return null;

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(entryId);
      onClose();
    } catch {
      // toast показывается в onError мутации
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold">Удалить запись?</h2>
        <p className="mt-2 text-sm text-slate-600">{label}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Отмена
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Удаление…" : "Удалить"}
          </Button>
        </div>
      </div>
    </div>
  );
}
