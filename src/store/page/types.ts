import type { TabStatus } from "../../types";

/** Функция показа статуса: её принимают формы и импортёры. */
export type PushStatus = (next: TabStatus) => void;

export type PageState = {
  status: TabStatus;
  /** Папка, открытая во вкладке «Папки». null — корень. */
  openedFolder: string | null;
  /** Папка, для которой открыта панель назначения слов. null — закрыта. */
  assignFolder: string | null;
};

export type PageActions = {
  pushStatus: PushStatus;
  clearStatus: () => void;

  openFolder: (name: string) => void;
  closeFolder: () => void;

  openAssign: (name: string) => void;
  closeAssign: () => void;
};

export type PageStore = PageState & PageActions;
