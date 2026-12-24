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

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/* Все записи строго последовательно */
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
      {
        params: { path: req.path },
      },
    );

    return convertToCamelCase(parseLink(res.data));
  }

  /* ---------- чтение словаря ---------- */

  static async downloadFile(): Promise<DiskSvcScheme.File.Result | null> {
    let link: DiskSvcScheme.DownloadLink.Result;

    try {
      link = await DiskSvc.getDownloadLink({
        path: CLOUD_FILE_PATH,
      });
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        return null;
      }

      throw e;
    }

    const raw = await DiskSvc.fetchHrefText(link.href);

    if (!raw.trim()) {
      return null;
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new ApiError("Файл на Диске повреждён (невалидный JSON)", 0);
    }

    const check = cloudFileDTOSchema.safeParse(parsed);

    if (!check.success) {
      console.error("Cloud file validation error:", check.error.flatten());

      throw new ApiError("Файл на Диске не соответствует ожидаемой схеме", 0);
    }

    return convertToCamelCase(check.data);
  }

  /* ---------- скачивание через прокси ---------- */

  private static async fetchHrefText(href: string): Promise<string> {
    const url = new URL(import.meta.env.VITE_CLOUD_DOWNLOAD_URL);

    url.searchParams.set("url", href);

    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      const body = await response.text();

      throw new ApiError(
        `Ошибка загрузки облачного файла: ${response.status}. ${body}`,
        response.status,
      );
    }

    return response.text();
  }

  /* ---------- запись словаря ---------- */

  private static async uploadOnce(
    payload: DiskSvcScheme.UploadFile.Request,
  ): Promise<void> {
    const link = await DiskSvc.getUploadLink({
      path: CLOUD_FILE_PATH,
      overwrite: true,
    });

    let response;

    try {
      response = await fileApi.put(link.href, JSON.stringify(payload), {
        headers: {
          "Content-Type": "text/plain;charset=UTF-8",
        },
      });
    } catch (e) {
      throw toApiError(e);
    }

    if (response.status === 202) {
      await sleep(ACCEPTED_SETTLE_MS);
    }
  }

  static async uploadFile(
    payload: DiskSvcScheme.UploadFile.Request,
  ): Promise<void> {
    return serialize(async () => {
      let lastError: unknown = null;

      for (let attempt = 0; attempt < RETRY_ATTEMPTS; attempt++) {
        try {
          await DiskSvc.uploadOnce(payload);
          return;
        } catch (e) {
          lastError = e;

          if (!isRetryable(e) || attempt === RETRY_ATTEMPTS - 1) {
            throw e;
          }

          await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt);
        }
      }

      throw lastError;
    });
  }

  /* ---------- удаление ---------- */

  static async deleteFile(
    req: DiskSvcScheme.DeleteFile.Request,
  ): Promise<DiskSvcScheme.DeleteFile.Result> {
    try {
      await api.delete("/resources", {
        params: {
          path: req.path,
          permanently: "true",
        },
      });
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        return;
      }

      throw e;
    }
  }
}
