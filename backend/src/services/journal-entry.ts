import type { Decimal } from "@prisma/client/runtime/library";
import { prisma } from "../lib/prisma.js";
import type {
  JournalEntryBody,
  JournalEntryPatch,
} from "../schemas/journal-entry.js";

/** Decimal из Prisma (БД) или number из валидированного API-запроса */
type VolumeInput = Decimal | number;

type JournalEntrySerializedInput = {
  id: string;
  workDate: Date;
  workTypeId: string;
  volume: Decimal;
  unit: string;
  executorName: string;
  createdAt: Date;
  updatedAt: Date;
  workType: { id: string; name: string; defaultUnit: string | null };
};

type JournalEntryWhere = {
  workDate?: {
    gte?: Date;
    lte?: Date;
  };
};

type JournalEntryOrderBy = {
  workDate: "asc" | "desc";
};

type JournalEntryUpdate = {
  workDate?: Date;
  workType?: { connect: { id: string } };
  volume?: VolumeInput;
  unit?: string;
  executorName?: string;
};

function parseWorkDate(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

function formatWorkDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function serializeEntry(entry: JournalEntrySerializedInput) {
  return {
    id: entry.id,
    work_date: formatWorkDate(entry.workDate),
    work_type_id: entry.workTypeId,
    work_type: {
      id: entry.workType.id,
      name: entry.workType.name,
      default_unit: entry.workType.defaultUnit,
    },
    volume: Number(entry.volume),
    unit: entry.unit,
    executor_name: entry.executorName,
    created_at: entry.createdAt.toISOString(),
    updated_at: entry.updatedAt.toISOString(),
  };
}

const includeWorkType = { workType: true } as const;

export async function listJournalEntries(params: {
  dateFrom?: string;
  dateTo?: string;
  sort?: "work_date:asc" | "work_date:desc";
}) {
  const where: JournalEntryWhere = {};

  if (params.dateFrom || params.dateTo) {
    where.workDate = {};
    if (params.dateFrom) {
      where.workDate.gte = parseWorkDate(params.dateFrom);
    }
    if (params.dateTo) {
      where.workDate.lte = parseWorkDate(params.dateTo);
    }
  }

  const orderBy: JournalEntryOrderBy = {
    workDate: params.sort === "work_date:asc" ? "asc" : "desc",
  };

  const entries = await prisma.journalEntry.findMany({
    where,
    orderBy,
    include: includeWorkType,
  });

  return entries.map(serializeEntry);
}

export async function getJournalEntry(id: string) {
  const entry = await prisma.journalEntry.findUnique({
    where: { id },
    include: includeWorkType,
  });
  return entry ? serializeEntry(entry) : null;
}

export async function workTypeExists(id: string) {
  const workType = await prisma.workType.findUnique({
    where: { id },
    select: { id: true },
  });

  return Boolean(workType);
}

export async function createJournalEntry(body: JournalEntryBody) {
  const entry = await prisma.journalEntry.create({
    data: {
      workDate: parseWorkDate(body.work_date),
      workTypeId: body.work_type_id,
      volume: body.volume,
      unit: body.unit,
      executorName: body.executor_name,
    },
    include: includeWorkType,
  });
  return serializeEntry(entry);
}

export async function updateJournalEntry(id: string, body: JournalEntryPatch) {
  const data: JournalEntryUpdate = {};

  if (body.work_date !== undefined) {
    data.workDate = parseWorkDate(body.work_date);
  }
  if (body.work_type_id !== undefined) {
    data.workType = { connect: { id: body.work_type_id } };
  }
  if (body.volume !== undefined) {
    data.volume = body.volume;
  }
  if (body.unit !== undefined) {
    data.unit = body.unit;
  }
  if (body.executor_name !== undefined) {
    data.executorName = body.executor_name;
  }

  const entry = await prisma.journalEntry.update({
    where: { id },
    data,
    include: includeWorkType,
  });
  return serializeEntry(entry);
}

export async function deleteJournalEntry(id: string) {
  await prisma.journalEntry.delete({ where: { id } });
}
