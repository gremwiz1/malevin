import type { JournalEntry } from "../types";
import { Button } from "./ui";

type Props = {
  entries: JournalEntry[];
  onEdit: (id: string) => void;
  onDelete: (entry: JournalEntry) => void;
};

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

function EntryActions({
  entry,
  onEdit,
  onDelete,
  className = "",
}: {
  entry: JournalEntry;
  onEdit: (id: string) => void;
  onDelete: (entry: JournalEntry) => void;
  className?: string;
}) {
  return (
    <div className={`flex gap-2 ${className}`}>
      <Button variant="ghost" type="button" onClick={() => onEdit(entry.id)}>
        Изменить
      </Button>
      <Button
        variant="ghost"
        type="button"
        className="text-red-600 hover:bg-red-50"
        onClick={() => onDelete(entry)}
      >
        Удалить
      </Button>
    </div>
  );
}

function JournalEntryCard({
  entry,
  onEdit,
  onDelete,
}: {
  entry: JournalEntry;
  onEdit: (id: string) => void;
  onDelete: (entry: JournalEntry) => void;
}) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {formatDate(entry.work_date)}
          </p>
          <h3 className="mt-1 text-base font-semibold text-slate-900">
            {entry.work_type.name}
          </h3>
        </div>
        <p className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-sm font-medium text-slate-700">
          {entry.volume} {entry.unit}
        </p>
      </div>
      <p className="text-sm text-slate-600">{entry.executor_name}</p>
      <EntryActions
        entry={entry}
        onEdit={onEdit}
        onDelete={onDelete}
        className="mt-4 border-t border-slate-100 pt-3"
      />
    </article>
  );
}

export function JournalTable({ entries, onEdit, onDelete }: Props) {
  if (entries.length === 0) {
    return (
      <p className="py-12 text-center text-slate-500">
        Записей пока нет. Добавьте первую запись в журнал.
      </p>
    );
  }

  return (
    <>
      <div className="space-y-3 p-2 md:hidden">
        {entries.map((entry) => (
          <JournalEntryCard
            key={entry.id}
            entry={entry}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="px-4 py-3 font-medium">Дата</th>
              <th className="px-4 py-3 font-medium">Вид работ</th>
              <th className="px-4 py-3 font-medium">Объём</th>
              <th className="px-4 py-3 font-medium">Исполнитель</th>
              <th className="px-4 py-3 text-right font-medium">Действия</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr
                key={entry.id}
                className="border-b border-slate-100 hover:bg-slate-50"
              >
                <td className="whitespace-nowrap px-4 py-3">
                  {formatDate(entry.work_date)}
                </td>
                <td className="px-4 py-3">{entry.work_type.name}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  {entry.volume} {entry.unit}
                </td>
                <td className="px-4 py-3">{entry.executor_name}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <EntryActions
                    entry={entry}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
