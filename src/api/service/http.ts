import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import {
  API_TIMEOUT_MS,
  DISK_API_BASE,
  FILE_TIMEOUT_MS,
} from "../../constants";
import {
  cloudLinkDTOSchema,
  diskErrorDTOSchema,
  type CloudLinkDTO,
} from "../schema";
import { ApiError } from "./errors";
import { clearToken, getToken, setProfile } from "./token";

/* ---------- ошибка из ответа ---------- */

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

/* ---------- api: запросы к Диску с токеном ---------- */

export const api = axios.create({
  baseURL: DISK_API_BASE,
  timeout: API_TIMEOUT_MS,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  /* Документация: API принимает application/json, но для /resources/content
     вызывающий код может попросить Accept: * — уважаем его. */
  if (!config.headers.has("Accept")) {
    config.headers.set("Accept", "application/json");
  }

  const token = getToken();
  if (token) config.headers.set("Authorization", "OAuth " + token);
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    const apiError = toApiError(error);

    /* 401 — единственный случай, когда считаем, что пользователь вышел. */
    if (apiError.status === 401) {
      clearToken();
      setProfile(null);
    }

    return Promise.reject(apiError);
  },
);

/* ---------- fileApi: загрузчик и хранилище, БЕЗ интерсепторов ----------
   На uploader ссылка уже авторизована подписью: заголовок Authorization
   там не нужен и ломает CORS. */

export const fileApi = axios.create({
  timeout: FILE_TIMEOUT_MS,
});

/* ---------- разбор объекта Link ---------- */

export function parseLink(raw: unknown): CloudLinkDTO {
  const parsed = cloudLinkDTOSchema.safeParse(raw);
  if (!parsed.success) throw new ApiError("Некорректный ответ: нет href", 0);
  if (parsed.data.templated) {
    throw new ApiError("Шаблонизированный URL не поддерживается", 0);
  }
  return parsed.data;
}
