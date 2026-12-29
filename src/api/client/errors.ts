import axios from "axios";
import { diskErrorDTOSchema } from "../schema";

export class ApiError extends Error {
  readonly status: number;
  code: string | undefined;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const parsed = diskErrorDTOSchema.safeParse(error.response?.data);

    const detail = parsed.success
      ? [parsed.data.error, parsed.data.description ?? parsed.data.message]
          .filter(Boolean)
          .join(": ")
      : "";

    return new ApiError(
      detail || error.message,
      status,
      parsed.success ? parsed.data.error : undefined,
    );
  }

  return new ApiError(
    error instanceof Error ? error.message : String(error),
    0,
  );
}

export const isUnauthorized = (e: unknown): boolean =>
  e instanceof ApiError && e.status === 401;

/* Ретраить имеет смысл транспорт (0), таймаут и явные «попробуй позже» */
const RETRYABLE_STATUSES = new Set([408, 423, 429, 500, 502, 503, 504]);

export const isRetryable = (error: unknown): boolean => {
  const { status } = toApiError(error);
  return status === 0 || RETRYABLE_STATUSES.has(status);
};
