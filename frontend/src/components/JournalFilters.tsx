import type { ListParams } from "../types";
import { Button, Input, Label } from "./ui";

type Props = {
  params: ListParams;
  onChange: (params: ListParams) => void;
};

export function JournalFilters({ params, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <div>
        <Label>Дата с</Label>
        <Input
          type="date"
          value={params.dateFrom ?? ""}
          onChange={(e) =>
            onChange({
              ...params,
              dateFrom: e.target.value || undefined,
            })
          }
        />
      </div>
      <div>
        <Label>Дата по</Label>
        <Input
          type="date"
          value={params.dateTo ?? ""}
          onChange={(e) =>
            onChange({
              ...params,
              dateTo: e.target.value || undefined,
            })
          }
        />
      </div>
      <div>
        <Label>Сортировка</Label>
        <select
          className="w-full min-w-[180px] rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          value={params.sort ?? "work_date:desc"}
          onChange={(e) =>
            onChange({
              ...params,
              sort: e.target.value as ListParams["sort"],
            })
          }
        >
          <option value="work_date:desc">Сначала новые</option>
          <option value="work_date:asc">Сначала старые</option>
        </select>
      </div>
      <Button
        variant="secondary"
        type="button"
        onClick={() => onChange({ sort: "work_date:desc" })}
      >
        Сбросить фильтры
      </Button>
    </div>
  );
}
