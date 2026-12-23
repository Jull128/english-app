import type { CloudState } from "../types/cloud";

export const CLOUD_TEXT: Record<CloudState, string> = {
  disabled: "Только в браузере",
  signedOut: "Вход не выполнен",
  syncing: "Загрузка…",
  ready: "Яндекс.Диск",
  error: "Диск недоступен",
};

export const CLOUD_COLOR: Record<CloudState, string> = {
  disabled: "text-muted",
  signedOut: "text-muted",
  syncing: "text-accent",
  ready: "text-ok",
  error: "text-bad",
};

export const CLOUD_COPY = {
  signIn: "Войти через Яндекс",
  signOut: "Выйти",
  retry: "Повторить синхронизацию",
  deleteData: "Удалить данные",
  deleteTitle: "Удалить файл словаря с Яндекс.Диска и локальные данные",
  legalPrefix: "Нажимая «Войти», вы принимаете",
  legalAnd: "и",
} as const;
