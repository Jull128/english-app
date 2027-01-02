import { useCallback, useEffect, useMemo, useState } from "react";
import { STORAGE_KEYS, WORDS_TEXT, WORDS_VIEW_MODES } from "../constants";
import {
  FOLDER_NAV_EVENT,
  folderCounts,
  folderNames,
  getOpenedFolder,
  NO_FOLDER,
  setOpenedFolder as persistOpenedFolder,
} from "../lib";
import { useFolders, useWords } from "../store";
import type { WordsViewMode } from "../types";

const readMode = (): WordsViewMode => {
  try {
    return localStorage.getItem(STORAGE_KEYS.wordsViewMode) === "list"
      ? "list"
      : "cards";
  } catch {
    return "cards";
  }
};

const saveMode = (mode: WordsViewMode): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.wordsViewMode, mode);
  } catch {
    /* приватный режим */
  }
};

export const useWordsView = () => {
  const words = useWords();
  const folders = useFolders();

  /* null — корень, NO_FOLDER — «без папки», иначе имя папки.
     Значение переживает переключение вкладок: его пишет и читает folderNav. */
  const [openedFolder, setOpenedState] = useState<string | null>(
    getOpenedFolder,
  );
  const [query, setQuery] = useState("");
  const [viewMode, setMode] = useState<WordsViewMode>(readMode);

  const names = useMemo(() => folderNames(folders, words), [folders, words]);
  const counts = useMemo(() => folderCounts(words), [words]);
  const noFolderCount = useMemo(
    () => words.filter((w) => !w.folder).length,
    [words],
  );

  /* провалились в папку — запоминаем её для вкладки «Папки» и перезагрузки */
  useEffect(() => {
    persistOpenedFolder(openedFolder);
  }, [openedFolder]);

  /* папку открыли из вкладки «Папки» — подхватываем, даже если хук уже смонтирован */
  useEffect(() => {
    const onNav = (e: Event) => {
      const name = (e as CustomEvent<string | null>).detail ?? null;
      setOpenedState(name);
      setQuery("");
    };

    window.addEventListener(FOLDER_NAV_EVENT, onNav);
    return () => window.removeEventListener(FOLDER_NAV_EVENT, onNav);
  }, []);

  /* открытую папку могли удалить или переименовать */
  useEffect(() => {
    if (!openedFolder || openedFolder === NO_FOLDER) return;
    if (!names.includes(openedFolder)) setOpenedState(null);
  }, [openedFolder, names]);

  const enter = useCallback((name: string) => {
    setOpenedState(name);
    setQuery("");
  }, []);

  const leave = useCallback(() => {
    setOpenedState(null);
    setQuery("");
  }, []);

  const setViewMode = useCallback((mode: WordsViewMode) => {
    setMode(mode);
    saveMode(mode);
  }, []);

  /* плитки папок для корневого экрана */
  const folderTiles = useMemo(
    () => names.map((name) => ({ name, count: counts.get(name) ?? 0 })),
    [names, counts],
  );

  /* слова открытой области — до применения поиска */
  const scopeWords = useMemo(() => {
    return words;
    if (openedFolder === null) return words;
    if (openedFolder === NO_FOLDER) return words.filter((w) => !w.folder);
    return words.filter((w) => w.folder === openedFolder);
  }, [words, openedFolder]);

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return scopeWords;

    return scopeWords.filter(
      (w) =>
        w.en.toLocaleLowerCase().includes(q) ||
        w.ru.toLocaleLowerCase().includes(q),
    );
  }, [scopeWords, query]);

  const isInside = openedFolder !== null;

  return {
    /* навигация */
    openedFolder,
    isInside,
    folderLabel:
      openedFolder === null
        ? WORDS_TEXT.allWords
        : openedFolder === NO_FOLDER
          ? WORDS_TEXT.noFolder
          : openedFolder,
    enter,
    leave,
    folderTiles,
    noFolderCount,

    /* поиск и режим */
    query,
    setQuery,
    viewMode,
    setViewMode,
    modes: WORDS_VIEW_MODES,

    /* данные */
    total: words.length,
    scopeCount: scopeWords.length,
    visible,
  };
};
