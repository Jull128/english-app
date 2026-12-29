import type { SetStoreState } from "../../shared";
import type { PageActions, PageStore } from "./types";

export const action = (set: SetStoreState<PageStore>): PageActions => {
  const pushStatus: PageActions["pushStatus"] = (nextStatus) => {
    set({ status: nextStatus });
  };

  const clearStatus: PageActions["clearStatus"] = () => {
    set({ status: null });
  };

  /* Уходим в папку — панель назначения закрываем: она относится к списку */
  const openFolder: PageActions["openFolder"] = (folderName) => {
    set({ openedFolder: folderName, assignFolder: null });
  };

  const closeFolder: PageActions["closeFolder"] = () => {
    set({ openedFolder: null });
  };

  const openAssign: PageActions["openAssign"] = (folderName) => {
    set({ assignFolder: folderName });
  };

  const closeAssign: PageActions["closeAssign"] = () => {
    set({ assignFolder: null });
  };

  return {
    pushStatus,
    clearStatus,
    openFolder,
    closeFolder,
    openAssign,
    closeAssign,
  };
};
