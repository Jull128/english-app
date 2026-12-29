/* Значения сетевого слоя. Только константы: ни функций, ни состояния. */

export const YANDEX_DISK_API_URL = "https://cloud-api.yandex.net/v1/disk";
export const YANDEX_AUTHORIZE_URL = "https://oauth.yandex.ru/authorize";
export const YANDEX_PROFILE_URL = "https://login.yandex.ru/info?format=json";

export const CLOUD_API_URL = "https://cloud-api.yandex.net/v1/disk";
/** Файл словаря в папке приложения. Право: cloud_api:disk.app_folder. */
export const CLOUD_FILE_PATH = "app:/english-trainer.json";

export const API_TIMEOUT_MS = 20_000;
export const FILE_TIMEOUT_MS = 60_000;

/** 423 — ресурс занят другой операцией, 429 — лимит запросов, 5xx — сервер. */
export const RETRYABLE_STATUSES = new Set<number>([423, 429, 500, 502, 503]);
export const RETRY_ATTEMPTS = 4;
export const RETRY_BASE_DELAY_MS = 500;

/** 202 Accepted: файл принят, но ещё не перенесён в Диск — даём осесть. */
export const ACCEPTED_SETTLE_MS = 500;

/** Дебаунс выгрузки в облако после последней правки. */
export const CLOUD_PUSH_DELAY = 2_500;

export const TOKEN_DEFAULT_TTL_MS = 365 * 24 * 60 * 60 * 1000;

export const YANDEX_CLIENT_ID = import.meta.env.VITE_YANDEX_CLIENT_ID ?? "";
export const CLOUD_ENABLED = Boolean(YANDEX_CLIENT_ID);

export const MANUAL_QUERY_OPTIONS = {
  retry: false,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const;
