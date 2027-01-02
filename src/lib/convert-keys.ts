import { type ConvertKeysToCamelCaseResult } from "./cloud";

const toCamel = (key: string): string =>
  key.replace(/_+([a-zA-Z0-9])/g, (_, c: string) => c.toUpperCase());

export function convertToCamelCase<T>(
  value: T,
): ConvertKeysToCamelCaseResult<T> {
  if (Array.isArray(value)) {
    return value.map((item) =>
      convertToCamelCase(item),
    ) as ConvertKeysToCamelCaseResult<T>;
  }

  if (value instanceof Date) return value as ConvertKeysToCamelCaseResult<T>;

  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};

    for (const [key, item] of Object.entries(
      value as Record<string, unknown>,
    )) {
      out[toCamel(key)] = convertToCamelCase(item);
    }

    return out as ConvertKeysToCamelCaseResult<T>;
  }

  return value as ConvertKeysToCamelCaseResult<T>;
}
