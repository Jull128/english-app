/* Значения сетевого слоя. Импортируются из service/, query/ и hook'ов.
   Здесь только константы: ни функций, ни состояния, ни обращений к сети. */

/* ---------- адреса ---------- */

export const DISK_API_BASE = "https://cloud-api.yandex.net/v1/disk";
export const YANDEX_AUTHORIZE_URL = "https://oauth.yandex.ru/authorize";
export const YANDEX_PROFILE_URL = "https://login.yandex.ru/info?format=json";

/* ---------- файл словаря на Диске ---------- */

/** Папка приложения. Требуется право cloud_api:disk.app_folder. */
export const CLOUD_FILE_PATH = "app:/english-trainer.json";

/** Имя файла — для «Экспорт» и для подсказок пользователю. */
export const CLOUD_FILE_NAME = "english-trainer.json";

/* ---------- таймауты ---------- */

/** Обычные запросы к API Диска: метаданные, ссылки. */
export const API_TIMEOUT_MS = 20_000;

/** Загрузка и скачивание содержимого: файл может быть большим. */
export const FILE_TIMEOUT_MS = 60_000;

/* ---------- повторы ---------- */

/** 423 — ресурс занят другой операцией, 429 — лимит запросов, 5xx — сервер. */
export const RETRYABLE_STATUSES = new Set<number>([423, 429, 500, 502, 503]);

/** Всего попыток, включая первую. */
export const RETRY_ATTEMPTS = 4;

/** Пауза перед второй попыткой; дальше удваивается: 0.5 → 1 → 2 с. */
export const RETRY_BASE_DELAY_MS = 500;

/* ---------- прочее ---------- */

/** 202 Accepted: файл принят, но ещё не перенесён в Диск — даём осесть,
    иначе следующая операция по тому же пути получит 423. */
export const ACCEPTED_SETTLE_MS = 500;

/** Дебаунс выгрузки в облако после последней правки. */
export const CLOUD_PUSH_DELAY = 2_500;

/** Срок жизни токена по умолчанию, если в ответе нет expires_in. */
export const TOKEN_DEFAULT_TTL_MS = 365 * 24 * 60 * 60 * 1000;

/* ---------- окружение ---------- */

/** Client ID публичен: уходит в URL oauth.yandex.ru и в бандл. */
export const YANDEX_CLIENT_ID = import.meta.env.VITE_YANDEX_CLIENT_ID ?? "";

/** Без Client ID приложение работает только локально, кнопка входа скрыта. */
export const CLOUD_ENABLED = Boolean(YANDEX_CLIENT_ID);
