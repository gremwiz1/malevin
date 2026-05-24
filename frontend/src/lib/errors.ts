import { ApiRequestError } from "../api/client";

export function getErrorMessage(error: unknown, fallback = "Произошла ошибка") {
  if (error instanceof ApiRequestError) {
    if (error.errors?.length) {
      return error.errors.map((e) => e.message).join(". ");
    }
    return error.message || fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
