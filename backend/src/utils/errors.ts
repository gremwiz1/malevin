import { ZodError } from "zod";
import type { Response } from "express";

export type FieldError = {
  field: string;
  message: string;
};

export function formatZodErrors(error: ZodError): FieldError[] {
  return error.issues.map((e) => ({
    field: e.path.join(".") || "body",
    message: e.message,
  }));
}

export function sendValidationError(res: Response, error: ZodError) {
  return res.status(400).json({ errors: formatZodErrors(error) });
}

export function sendNotFound(res: Response, message = "Not found") {
  return res.status(404).json({ message });
}
