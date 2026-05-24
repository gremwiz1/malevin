import type { ApiError } from "../types";

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: ApiError["errors"]
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errors = data?.errors as ApiError["errors"] | undefined;
    throw new ApiRequestError(
      data?.message ?? "Request failed",
      response.status,
      errors
    );
  }

  return data as T;
}
