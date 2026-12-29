const logStorageError = (action: string, key: string, error: unknown): void => {
  console.error(`[storage] Не удалось ${action} «${key}»`, error);
};

export const readJson = (key: string): unknown => {
  let raw: string | null;

  try {
    raw = localStorage.getItem(key);
  } catch (error) {
    logStorageError("прочитать", key, error);
    return null;
  }

  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch (error) {
    /* Только имя ошибки: в её тексте может быть фрагмент токена */
    logStorageError(
      "разобрать",
      key,
      error instanceof Error ? error.name : "Unknown error",
    );
    return null;
  }
};

export const writeJson = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    logStorageError("сохранить", key, error);
  }
};

export const removeItem = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    logStorageError("удалить", key, error);
  }
};
