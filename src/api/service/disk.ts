import {
  ACCEPTED_SETTLE_MS,
  CLOUD_FILE_PATH,
  RETRY_ATTEMPTS,
  RETRY_BASE_DELAY_MS,
} from "../../constants";
import { convertToCamelCase } from "../../lib/convertKeys";
import { cloudFileDTOSchema, type DiskSvcScheme } from "../schema";
import { ApiError, isRetryable } from "./errors";
import { api, fileApi, parseLink, toApiError } from "./http";
import { authHeader } from "./token";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/* Все записи строго по одной: два PUT на один path дают 423 Resource is locked. */
let tail: Promise<unknown> = Promise.resolve();

function serialize<T>(task: () => Promise<T>): Promise<T> {
  const run = tail.then(task, task);
  tail = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export class DiskSvc {
  /* ---------- ссылки ---------- */

  static async getUploadLink(
    req: DiskSvcScheme.UploadLink.Request,
  ): Promise<DiskSvcScheme.UploadLink.Result> {
    /* GET, а не POST: POST у этого эндпоинта = «сохранить файл из интернета»
       и требует параметр url. */
    const res = await api.get<DiskSvcScheme.UploadLink.Response>(
      "/resources/upload",
      {
        params: { path: req.path, overwrite: req.overwrite ? "true" : "false" },
      },
    );

    return convertToCamelCase(parseLink(res.data));
  }

  static async getDownloadLink(
    req: DiskSvcScheme.DownloadLink.Request,
  ): Promise<DiskSvcScheme.DownloadLink.Result> {
    const res = await api.get<DiskSvcScheme.DownloadLink.Response>(
      "/resources/download",
      { params: { path: req.path } },
    );

    return convertToCamelCase(parseLink(res.data));
  }

  /* ---------- чтение словаря ---------- */

  static async downloadFile(): Promise<DiskSvcScheme.File.Result | null> {
    let link: DiskSvcScheme.DownloadLink.Result;

    try {
      link = await DiskSvc.getDownloadLink({ path: CLOUD_FILE_PATH });
    } catch (e) {
      /* 404 — файла ещё нет, нормальное первое состояние */
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }

    const raw = await DiskSvc.fetchHrefText(link.href);
    if (!raw.trim()) return null;

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new ApiError("Файл на Диске повреждён (не JSON)", 0);
    }

    const check = cloudFileDTOSchema.safeParse(parsed);
    if (!check.success) throw new ApiError("Файл не подходит по схеме", 0);

    return convertToCamelCase(check.data);
  }

  /* Ссылка из /resources/download живёт на downloader.disk.yandex.ru.
     Сначала пробуем её «простым» запросом: без Authorization и без
     не-safelisted заголовков — тогда браузер не шлёт OPTIONS, а редирект
     302 → *.storage.yandex.net проходит сам. Токен добавляем только если
     Диск его потребовал (тогда на хосте возможен CORS — см. ниже). */
  private static async fetchHrefText(href: string): Promise<string> {
    let res: Response;

    try {
      res = await fetch(href, {
        method: "GET",
        credentials: "omit",
        redirect: "follow",
        headers: { Accept: "*/*" },
      });
    } catch {
      throw new ApiError(
        "Запрос к downloader заблокирован браузером (CORS) или сеть недоступна",
        0,
      );
    }

    if (res.ok) return res.text();

    if (res.status !== 401 && res.status !== 403) {
      throw new ApiError("download " + res.status, res.status);
    }

    /* Диск потребовал токен. Authorization — не-safelisted заголовок,
       значит будет preflight; downloader должен ответить на него ACAO. */
    const header = authHeader();
    if (!header) throw new ApiError("Нет токена", 401);

    try {
      const withAuth = await fetch(href, {
        method: "GET",
        credentials: "omit",
        redirect: "follow",
        headers: { Accept: "*/*", ...header },
      });

      if (withAuth.ok) return withAuth.text();

      const body = await withAuth.text();
      throw new ApiError(
        "download " +
          withAuth.status +
          (body ? " — " + body.slice(0, 200) : ""),
        withAuth.status,
      );
    } catch (e) {
      if (e instanceof ApiError) throw e;

      throw new ApiError(
        "Ссылка на скачивание требует OAuth-токен, а запрос с ним блокирует CORS. " +
          "Нужен прокси или кнопка «Скачать файл» (window.open).",
        0,
      );
    }
  }

  /* ---------- запись словаря ---------- */

  private static async uploadOnce(
    payload: DiskSvcScheme.UploadFile.Request,
  ): Promise<void> {
    /* ссылка запрашивается заново на каждой попытке: она живёт 30 минут */
    const link = await DiskSvc.getUploadLink({
      path: CLOUD_FILE_PATH,
      overwrite: true,
    });

    let res;

    try {
      /* По href — без Authorization: ссылка уже подписана, а лишний
         заголовок включает preflight к uploader*.disk.yandex.net.
         text/plain — «простой» тип, тоже без preflight. */
      res = await fileApi.put(link.href, JSON.stringify(payload), {
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
      });
    } catch (e) {
      throw toApiError(e);
    }

    /* 202 Accepted — файл принят, но ещё не перенесён в Диск: даём осесть. */
    if (res.status === 202) await sleep(ACCEPTED_SETTLE_MS);
  }

  static async uploadFile(
    payload: DiskSvcScheme.UploadFile.Request,
  ): Promise<void> {
    return serialize(async () => {
      let last: unknown = null;

      for (let attempt = 0; attempt < RETRY_ATTEMPTS; attempt++) {
        try {
          await DiskSvc.uploadOnce(payload);
          return;
        } catch (e) {
          last = e;
          if (!isRetryable(e) || attempt === RETRY_ATTEMPTS - 1) throw e;
          await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
        }
      }

      throw last;
    });
  }

  /* ---------- удаление ---------- */

  static async deleteFile(
    req: DiskSvcScheme.DeleteFile.Request,
  ): Promise<DiskSvcScheme.DeleteFile.Result> {
    try {
      await api.delete("/resources", {
        params: { path: req.path, permanently: "true" },
      });
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return;
      throw e;
    }
  }
}
