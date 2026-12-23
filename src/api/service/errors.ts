import { RETRYABLE_STATUSES } from "../../constants";

export class ApiError extends Error {
  status: number;
  code: string | undefined;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export const isUnauthorized = (e: unknown): boolean =>
  e instanceof ApiError && e.status === 401;

export const isRetryable = (e: unknown): boolean => {
  if (!(e instanceof ApiError)) return false;
  if (e.status === 0) return true; // сеть, таймаут
  return RETRYABLE_STATUSES.has(e.status);
};
