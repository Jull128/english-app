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

  /* ---------- скачивание по временной ссылке ---------- */

  private static async fetchHrefText(href: string): Promise<string> {
    let response: Response;

    try {
      response = await fetch(href, {
        method: "GET",
        credentials: "omit",
        redirect: "follow",
        cache: "no-store",
        headers: {
          Accept: "*/*",
        },
      });
    } catch (e) {
      console.error("Yandex Disk download fetch error:", e);

      throw new ApiError(
        "Не удалось получить файл с Яндекс.Диска. " +
          "Возможна блокировка CORS или ошибка сети. " +
          "Проверь конечный URL и CORS-заголовки сервера.",
        0,
      );
    }

    console.log("Yandex Disk download:", {
      status: response.status,
      statusText: response.statusText,
      url: response.url,
      redirected: response.redirected,
      contentType: response.headers.get("content-type"),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");

      console.error("Yandex Disk download response:", {
        status: response.status,
        url: response.url,
        body: body.slice(0, 1000),
      });

      if (response.status === 401 || response.status === 403) {
        throw new ApiError(
          `Яндекс.Диск отказал в скачивании: HTTP ${response.status}. ` +
            "Временная ссылка недействительна, истекла или доступ запрещён. " +
            (body ? `Ответ сервера: ${body.slice(0, 300)}` : ""),
          response.status,
        );
      }

      throw new ApiError(
        `Ошибка скачивания файла: HTTP ${response.status}`,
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
