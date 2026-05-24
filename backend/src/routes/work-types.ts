import { Router } from "express";
import { prisma } from "../lib/prisma.js";

type WorkTypeRecord = {
  id: string;
  name: string;
  defaultUnit: string | null;
};

function toWorkTypeDto(record: WorkTypeRecord) {
  return {
    id: record.id,
    name: record.name,
    default_unit: record.defaultUnit,
  };
}

export const workTypesRouter = Router();

workTypesRouter.get("/", async (_req, res, next) => {
  try {
    const types = await prisma.workType.findMany({
      orderBy: { name: "asc" },
    });
    res.json(types.map(toWorkTypeDto));
  } catch (err) {
    next(err);
  }
});
