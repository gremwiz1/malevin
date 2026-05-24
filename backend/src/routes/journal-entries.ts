import { Router } from "express";
import { ZodError } from "zod";
import { idParamSchema } from "../schemas/common.js";
import {
  journalEntryBodySchema,
  journalEntryPatchSchema,
  listQuerySchema,
} from "../schemas/journal-entry.js";
import {
  createJournalEntry,
  deleteJournalEntry,
  getJournalEntry,
  listJournalEntries,
  updateJournalEntry,
  workTypeExists,
} from "../services/journal-entry.js";
import { sendNotFound, sendValidationError } from "../utils/errors.js";

export const journalEntriesRouter = Router();

journalEntriesRouter.get("/", async (req, res, next) => {
  try {
    const query = listQuerySchema.parse(req.query);
    const entries = await listJournalEntries(query);
    res.json(entries);
  } catch (err) {
    if (err instanceof ZodError) {
      return sendValidationError(res, err);
    }
    next(err);
  }
});

journalEntriesRouter.get("/:id", async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const entry = await getJournalEntry(id);
    if (!entry) {
      return sendNotFound(res, "Journal entry not found");
    }
    res.json(entry);
  } catch (err) {
    if (err instanceof ZodError) {
      return sendValidationError(res, err);
    }
    next(err);
  }
});

journalEntriesRouter.post("/", async (req, res, next) => {
  try {
    const body = journalEntryBodySchema.parse(req.body);

    if (!(await workTypeExists(body.work_type_id))) {
      return res.status(400).json({
        errors: [
          {
            field: "work_type_id",
            message: "Work type does not exist",
          },
        ],
      });
    }

    const entry = await createJournalEntry(body);
    res.status(201).json(entry);
  } catch (err) {
    if (err instanceof ZodError) {
      return sendValidationError(res, err);
    }
    next(err);
  }
});

journalEntriesRouter.patch("/:id", async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const body = journalEntryPatchSchema.parse(req.body);

    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        errors: [{ field: "body", message: "At least one field is required" }],
      });
    }

    if (body.work_type_id && !(await workTypeExists(body.work_type_id))) {
      return res.status(400).json({
        errors: [
          {
            field: "work_type_id",
            message: "Work type does not exist",
          },
        ],
      });
    }

    const existing = await getJournalEntry(id);
    if (!existing) {
      return sendNotFound(res, "Journal entry not found");
    }

    const entry = await updateJournalEntry(id, body);
    res.json(entry);
  } catch (err) {
    if (err instanceof ZodError) {
      return sendValidationError(res, err);
    }
    if (
      err instanceof Error &&
      "code" in err &&
      (err as { code: string }).code === "P2025"
    ) {
      return sendNotFound(res, "Journal entry not found");
    }
    next(err);
  }
});

journalEntriesRouter.delete("/:id", async (req, res, next) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const existing = await getJournalEntry(id);
    if (!existing) {
      return sendNotFound(res, "Journal entry not found");
    }

    await deleteJournalEntry(id);
    res.status(204).send();
  } catch (err) {
    if (err instanceof ZodError) {
      return sendValidationError(res, err);
    }
    if (
      err instanceof Error &&
      "code" in err &&
      (err as { code: string }).code === "P2025"
    ) {
      return sendNotFound(res, "Journal entry not found");
    }
    next(err);
  }
});
