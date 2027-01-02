import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { FOLDER_TEXT } from "../constants";
import { folderNames, requestOpenFolder } from "../lib";
import { useFolders, useWords, useWordsStore } from "../store";
import { useTabStatus } from "./use-tab-status";

type Options = {
  /** переключить вкладку на «Слова» — папка уже запрошена через folderNav */
  onOpenWords?: () => void;
};

export const useFolderView = (options: Options = {}) => {
  const { onOpenWords } = options;

  const words = useWords();
  const folders = useFolders();

  /* имена действий стора — сверьте со своим useWordsStore */
  const addFolder = useWordsStore.use.addFolder();
  const renameFolder = useWordsStore.use.renameFolder();
  const deleteFolder = useWordsStore.use.deleteFolder();
  const assignToFolder = useWordsStore.use.assignToFolder();

  const { status, push } = useTabStatus();

  /* ---------- создание папки ---------- */

  const [newName, setNewName] = useState("");

  const onCreate = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      const name = newName.trim();
      if (!name) return;

      if (folders.includes(name) || words.some((w) => w.folder === name)) {
        push({ kind: "bad", text: FOLDER_TEXT.exists });
        return;
      }

      addFolder(name);
      setNewName("");
      push({ kind: "ok", text: FOLDER_TEXT.created(name) });
    },
    [addFolder, folders, newName, push, words],
  );

  /* ---------- список папок ---------- */

  const list = useMemo(() => folderNames(folders, words), [folders, words]);
  const isEmpty = list.length === 0;

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of words) {
      if (w.folder) map.set(w.folder, (map.get(w.folder) ?? 0) + 1);
    }
    return map;
  }, [words]);

  const wordCount = useCallback(
    (name: string) => counts.get(name) ?? 0,
    [counts],
  );

  const onRename = useCallback(
    (name: string) => {
      const next = prompt(FOLDER_TEXT.renamePrompt, name)?.trim();
      if (!next || next === name) return;

      if (folders.includes(next) || words.some((w) => w.folder === next)) {
        push({ kind: "bad", text: FOLDER_TEXT.exists });
        return;
      }

      renameFolder(name, next);
      push({ kind: "ok", text: FOLDER_TEXT.renamed(name, next) });
    },
    [folders, push, renameFolder, words],
  );

  const onDelete = useCallback(
    (name: string) => {
      if (!confirm(FOLDER_TEXT.deleteConfirm(name))) return;

      deleteFolder(name);
      push({ kind: "ok", text: FOLDER_TEXT.deleted(name) });
    },
    [deleteFolder, push],
  );

  /* ---------- проваливание в папку ---------- */

  const [openedFolder, setOpenedFolder] = useState<string | null>(null);
  const [folderQuery, setFolderQuery] = useState("");

  const enterFolder = useCallback((name: string) => {
    setOpenedFolder(name);
    setFolderQuery("");
  }, []);

  const leaveFolder = useCallback(() => {
    setOpenedFolder(null);
    setFolderQuery("");
  }, []);

  /* папку удалили, пока мы внутри неё */
  useEffect(() => {
    if (openedFolder && !list.includes(openedFolder)) setOpenedFolder(null);
  }, [openedFolder, list]);

  const folderAll = useMemo(
    () => (openedFolder ? words.filter((w) => w.folder === openedFolder) : []),
    [words, openedFolder],
  );

  const folderWords = useMemo(() => {
    const q = folderQuery.trim().toLocaleLowerCase();
    if (!q) return folderAll;

    return folderAll.filter(
      (w) =>
        w.en.toLocaleLowerCase().includes(q) ||
        w.ru.toLocaleLowerCase().includes(q),
    );
  }, [folderAll, folderQuery]);

  /* открыть ту же папку во вкладке «Слова» */
  const openInWords = useCallback(
    (name: string) => {
      requestOpenFolder(name);
      onOpenWords?.();
    },
    [onOpenWords],
  );

  /* ---------- панель назначения слов ---------- */

  const [assignFolder, setAssignFolder] = useState<string | null>(null);
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const [query, setQuery] = useState("");

  const isAssignOpen = assignFolder !== null;

  const visibleWords = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return words;

    return words.filter(
      (w) =>
        w.en.toLocaleLowerCase().includes(q) ||
        w.ru.toLocaleLowerCase().includes(q),
    );
  }, [words, query]);

  const visibleIds = useMemo(
    () => new Set(visibleWords.map((w) => w.id)),
    [visibleWords],
  );

  const activeChecked = useMemo(
    () => Array.from(checked).filter((id) => visibleIds.has(id)),
    [checked, visibleIds],
  );

  const allChecked =
    visibleWords.length > 0 && activeChecked.length === visibleWords.length;
  const someChecked =
    activeChecked.length > 0 && activeChecked.length < visibleWords.length;

  const openAssign = useCallback(
    (name: string) => {
      setAssignFolder(name);
      setQuery("");
      /* предвыбираем слова, которые уже лежат в этой папке */
      setChecked(
        new Set(words.filter((w) => w.folder === name).map((w) => w.id)),
      );
    },
    [words],
  );

  const closeAssign = useCallback(() => {
    setAssignFolder(null);
    setQuery("");
    setChecked(new Set());
  }, []);

  const toggle = useCallback((id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    setChecked((prev) => {
      const all =
        visibleWords.length > 0 && visibleWords.every((w) => prev.has(w.id));
      if (all) return new Set<string>();

      return new Set(visibleWords.map((w) => w.id));
    });
  }, [visibleWords]);

  const clearChecked = useCallback(() => setChecked(new Set<string>()), []);

  /* отмеченные — в папку, снятые — из папки; слова других папок не трогаем */
  const saveAssign = useCallback(() => {
    if (!assignFolder) return;

    const keep = new Set<string>(activeChecked);
    for (const w of words) {
      if (w.folder === assignFolder && !visibleIds.has(w.id)) keep.add(w.id);
    }

    const { added, removed } = assignToFolder(assignFolder, Array.from(keep));

    push({
      kind: "ok",
      text: FOLDER_TEXT.assignDone(assignFolder, added, removed),
    });

    closeAssign();
  }, [
    activeChecked,
    assignFolder,
    assignToFolder,
    closeAssign,
    push,
    visibleIds,
    words,
  ]);

  return {
    /* создание */
    newName,
    setNewName,
    onCreate,

    /* список */
    list,
    isEmpty,
    wordCount,
    onRename,
    onDelete,

    /* проваливание */
    openedFolder,
    folderQuery,
    setFolderQuery,
    folderWords,
    folderTotal: folderAll.length,
    enterFolder,
    leaveFolder,
    openInWords,

    /* назначение слов */
    isAssignOpen,
    assignFolder,
    query,
    setQuery,
    visibleWords,
    checked,
    activeChecked,
    allChecked,
    someChecked,
    toggle,
    toggleAll,
    clearChecked,
    openAssign,
    saveAssign,
    closeAssign,

    status,
  };
};
