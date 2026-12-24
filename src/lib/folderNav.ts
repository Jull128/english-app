const KEY = "english-trainer.opened-folder.v1";

export const FOLDER_NAV_EVENT = "english-trainer:open-folder";

/** Папка, в которую «провалились» последней. null — корень. */
export const getOpenedFolder = (): string | null => {
  try {
    return sessionStorage.getItem(KEY) || null;
  } catch {
    return null; /* приватный режим */
  }
};

export const setOpenedFolder = (name: string | null): void => {
  try {
    if (name) sessionStorage.setItem(KEY, name);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* приватный режим — просто не запоминаем */
  }
};

/** Открыть папку во вкладке «Слова»: пишем ключ и оповещаем смонтированный хук. */
export const requestOpenFolder = (name: string | null): void => {
  setOpenedFolder(name);
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(FOLDER_NAV_EVENT, { detail: name }));
};
