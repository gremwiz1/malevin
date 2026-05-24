import cors from "cors";
import express from "express";
import { journalEntriesRouter } from "./routes/journal-entries.js";
import { workTypesRouter } from "./routes/work-types.js";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/work-types", workTypesRouter);
app.use("/api/journal-entries", journalEntriesRouter);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use(
  (
    err: Error & { status?: number; body?: unknown; type?: string },
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (
      err instanceof SyntaxError &&
      (err.type === "entity.parse.failed" || "body" in err)
    ) {
      return res.status(400).json({
        errors: [{ field: "body", message: "Invalid JSON" }],
      });
    }

    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
);
