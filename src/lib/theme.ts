import { STORAGE_KEYS } from "../constants";

export type Theme = "light" | "dark";

const systemTheme = (): Theme =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

export const currentTheme = (): Theme => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.theme);
    if (raw === "light" || raw === "dark") return raw;
  } catch {
    /* приватный режим */
  }
  return systemTheme();
};

export const applyTheme = (theme: Theme): void => {
  document.documentElement.dataset.theme = theme;
};

export const toggleTheme = (theme: Theme): Theme => {
  const next: Theme = theme === "dark" ? "light" : "dark";

  applyTheme(next);
  try {
    localStorage.setItem(STORAGE_KEYS.theme, next);
  } catch {
    /* ignore */
  }
  return next;
};
