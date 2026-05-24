export type WorkType = {
  id: string;
  name: string;
  default_unit: string | null;
};

export type JournalEntry = {
  id: string;
  work_date: string;
  work_type_id: string;
  work_type: WorkType;
  volume: number;
  unit: string;
  executor_name: string;
  created_at: string;
  updated_at: string;
};

export type JournalEntryInput = {
  work_date: string;
  work_type_id: string;
  volume: number;
  unit: string;
  executor_name: string;
};

export type FieldError = {
  field: string;
  message: string;
};

export type ApiError = {
  errors: FieldError[];
};

export type ListParams = {
  dateFrom?: string;
  dateTo?: string;
  sort?: 'work_date:asc' | 'work_date:desc';
};
