import {
  ACCEPTED_SETTLE_MS,
  CLOUD_FILE_PATH,
  RETRY_ATTEMPTS,
  RETRY_BASE_DELAY_MS,
} from "../../constants";
import { createSerialQueue, sleep, withRetry } from "../../lib/async";
import { convertToCamelCase } from "../../lib/convert-keys";
import { ApiError, isRetryable } from "../client";
import {
  deleteResource,
  getDownloadHref,
  getFileText,
  getUploadHref,
  putFile,
} from "../requests";
import { cloudFileDTOSchema, type DiskSvcScheme } from "../schema";

const enqueue = createSerialQueue();

const isNotFound = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 404;

const parseCloudFile = (raw: string): DiskSvcScheme.File.Result => {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new ApiError("Файл на Диске повреждён (невалидный JSON)", 0);
  }

  const result = cloudFileDTOSchema.safeParse(json);
  if (!result.success) {
    console.error("Cloud file validation error:", result.error.flatten());
    throw new ApiError("Файл на Диске не соответствует ожидаемой схеме", 0);
  }

  return convertToCamelCase(result.data);
};

/** null: файла ещё нет или он пуст. */
export const loadCloudWords =
  async (): Promise<DiskSvcScheme.File.Result | null> => {
    let href: string;
    try {
      href = await getDownloadHref({ path: CLOUD_FILE_PATH });
    } catch (error) {
      if (isNotFound(error)) return null;
      throw error;
    }

    const raw = await getFileText(href);
    return raw.trim() ? parseCloudFile(raw) : null;
  };

const uploadOnce = async (
  payload: DiskSvcScheme.UploadFile.Request,
): Promise<void> => {
  const href = await getUploadHref({ path: CLOUD_FILE_PATH, overwrite: true });
  const status = await putFile(href, payload);
  if (status === 202) await sleep(ACCEPTED_SETTLE_MS);
};

export const saveCloudWords = (
  payload: DiskSvcScheme.UploadFile.Request,
): Promise<void> =>
  enqueue(() =>
    withRetry(() => uploadOnce(payload), {
      attempts: RETRY_ATTEMPTS,
      baseDelayMs: RETRY_BASE_DELAY_MS,
      shouldRetry: isRetryable,
    }),
  );

export const deleteCloudWords = (): Promise<void> =>
  enqueue(async () => {
    try {
      await deleteResource({ path: CLOUD_FILE_PATH });
    } catch (error) {
      if (!isNotFound(error)) throw error;
    }
  });
