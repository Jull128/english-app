import { ApiError } from "../client";
import { cloudLinkDTOSchema, type CloudLinkDTO } from "../schema";

export function parseLink(raw: unknown): CloudLinkDTO {
  const parsed = cloudLinkDTOSchema.safeParse(raw);
  if (!parsed.success) throw new ApiError("Некорректный ответ: нет href", 0);
  if (parsed.data.templated) {
    throw new ApiError("Шаблонизированный URL не поддерживается", 0);
  }
  return parsed.data;
}
