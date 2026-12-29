import type { DiskSvcScheme } from "../schema";
import { api, ApiError, fileApi } from "../client";
import { parseLink } from "./parse-link";

export const getUploadHref = async ({
  path,
  overwrite,
}: DiskSvcScheme.UploadLink.Request): Promise<string> => {
  const response = await api.get<DiskSvcScheme.UploadLink.Response>(
    "/resources/upload",
    { params: { path, overwrite: overwrite ? "true" : "false" } },
  );

  return parseLink(response.data).href;
};

export const getDownloadHref = async ({
  path,
}: DiskSvcScheme.DownloadLink.Request): Promise<string> => {
  const response = await api.get<DiskSvcScheme.DownloadLink.Response>(
    "/resources/download",
    { params: { path } },
  );

  return parseLink(response.data).href;
};

/** Возвращает HTTP-статус: 202 значит, что файл ещё обрабатывается. */
export const putFile = async (
  href: string,
  payload: DiskSvcScheme.UploadFile.Request,
): Promise<number> => {
  const response = await fileApi.put(href, JSON.stringify(payload), {
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
  });

  return response.status;
};

/** Скачивание через прокси. fetch нужен ради cache: "no-store". */
export const getFileText = async (href: string): Promise<string> => {
  const url = new URL(import.meta.env.VITE_CLOUD_DOWNLOAD_URL);
  url.searchParams.set("url", href);

  let response: Response;
  try {
    response = await fetch(url, { cache: "no-store" });
  } catch {
    throw new ApiError("Нет связи с сервером загрузки", 0);
  }

  const body = await response.text();
  if (!response.ok) {
    throw new ApiError(
      `Ошибка загрузки облачного файла: ${response.status}. ${body}`,
      response.status,
    );
  }

  return body;
};

export const deleteResource = async ({
  path,
}: DiskSvcScheme.DeleteFile.Request): Promise<void> => {
  await api.delete("/resources", { params: { path, permanently: "true" } });
};
