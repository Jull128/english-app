import {
  ACCEPTED_SETTLE_MS,
  CLOUD_FILE_PATH,
  RETRY_ATTEMPTS,
  RETRY_BASE_DELAY_MS,
} from "../../constants";
import { convertToCamelCase } from "../../lib";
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
        params: {
          path: req.path,
          overwrite: req.overwrite ? "true" : "false",
        },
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

    const header = authHeader();
    if (!header) throw new ApiError("Нет токена", 401);

    let res;

    try {
      /* Документация: файл скачивается по href с тем же OAuth-токеном. */
      res = await fileApi.get<string>(link.href, {
        headers: { Accept: "*/*", ...header },
        responseType: "text",
      });
    } catch (e) {
      throw toApiError(e);
    }

    const raw =
      typeof res.data === "string" ? res.data : JSON.stringify(res.data ?? "");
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
         заголовок включает CORS-preflight к uploader*.disk.yandex.net.
         text/plain — «простой» тип, тоже без preflight. */
      res = await fileApi.put(link.href, JSON.stringify(payload), {
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
      });
    } catch (e) {
      throw toApiError(e);
    }

    /* 202 Accepted — файл принят, но ещё не перенесён в Диск: даём осесть,
       иначе следующая операция по тому же пути получит 423. */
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
          await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt); // 0.5 → 1 → 2 с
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
      /* 404 — файла уже нет, для нас это успех */
      if (e instanceof ApiError && e.status === 404) return;
      throw e;
    }
  }
}
