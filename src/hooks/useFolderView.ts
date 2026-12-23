import { useMemo, useState, type FormEvent } from "react";
import {
  DELETE_FOLDER_CONFIRM,
  DELETE_FOLDER_EMPTY_CONFIRM,
  FOLDER_TEXT,
  RENAME_PROMPT,
} from "../constants/copy";
import { clean, folderCounts, folderNames } from "../lib/words";
import { useWordsStore } from "../store";
import { EMPTY_SCOPE_DATA } from "../store/words/state";
import type { TabStatus } from "../types/ui";
import type { Word } from "../types/word";

const matches = (w: Word, q: string): boolean =>
  w.en.toLocaleLowerCase().includes(q) || w.ru.toLocaleLowerCase().includes(q);

export const useFolderView = () => {
  const scope = useWordsStore.use.scope();
  const data = useWordsStore.use.data();
  const addFolder = useWordsStore.use.addFolder();
  const renameFolder = useWordsStore.use.renameFolder();
  const deleteFolder = useWordsStore.use.deleteFolder();
  const setWordsFolder = useWordsStore.use.setWordsFolder();

  const { words, folders } = data[scope] ?? EMPTY_SCOPE_DATA;

  /* ---------- список папок ---------- */

  const list = useMemo(() => folderNames(folders, words), [folders, words]);
  const counts = useMemo(() => folderCounts(words), [words]);

  /* ---------- создание ---------- */

  const [newName, setNewName] = useState("");
  const [status, setStatus] = useState<TabStatus>(null);

  const onCreate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!clean(newName)) {
      setStatus({ kind: "bad", text: FOLDER_TEXT.createEmpty });
      return;
    }

    /* addFolder вернёт false, если папка уже есть */
    if (!addFolder(newName)) {
      setStatus({ kind: "bad", text: FOLDER_TEXT.createDupe });
      return;
    }

    setNewName("");
    setStatus(null);
  };

  /* ---------- переименование / удаление ---------- */

  const onRename = (name: string) => {
    const next = prompt(RENAME_PROMPT(name), name);
    if (next === null) return;
    renameFolder(name, next);
  };

  const onDelete = (name: string) => {
    const count = counts.get(name) ?? 0;
    const text = count
      ? DELETE_FOLDER_CONFIRM(name, count)
      : DELETE_FOLDER_EMPTY_CONFIRM(name);

    if (!confirm(text)) return;
    deleteFolder(name);

    /* если панель была открыта на этой папке — закрываем */
    if (assignFolder === name) closeAssign();
  };

  /* ---------- панель назначения ---------- */

  const [assignFolder, setAssignFolder] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [checked, setChecked] = useState<Set<string>>(() => new Set());

  const visibleWords = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return q ? words.filter((w) => matches(w, q)) : words;
  }, [words, query]);

  const activeChecked = useMemo(
    () => visibleWords.filter((w) => checked.has(w.id)).map((w) => w.id),
    [visibleWords, checked],
  );

  const allChecked =
    visibleWords.length > 0 && activeChecked.length === visibleWords.length;
  const someChecked =
    activeChecked.length > 0 && activeChecked.length < visibleWords.length;

  const openAssign = (name: string) => {
    setAssignFolder(name);
    setQuery("");
    /* в папке отмеченными показываем ровно то, что в ней уже лежит */
    setChecked(
      new Set(words.filter((w) => w.folder === name).map((w) => w.id)),
    );
  };

  const closeAssign = () => {
    setAssignFolder(null);
    setQuery("");
    setChecked(new Set());
  };

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (allChecked) visibleWords.forEach((w) => next.delete(w.id));
      else visibleWords.forEach((w) => next.add(w.id));
      return next;
    });
  };

  const clearChecked = () => setChecked(new Set());

  /* Сохранение: отмеченные — назначаем, снятые в этой папке — снимаем */
  const saveAssign = () => {
    const name = assignFolder;
    if (!name) return;

    const toAssign = Array.from(checked);
    const toUnassign = words
      .filter((w) => w.folder === name && !checked.has(w.id))
      .map((w) => w.id);

    if (toAssign.length) setWordsFolder(toAssign, name);
    if (toUnassign.length) setWordsFolder(toUnassign, "");

    closeAssign();
  };

  return {
    /* список */
    list,
    counts,
    wordCount: (name: string) => counts.get(name) ?? 0,
    isEmpty: list.length === 0,

    /* создание */
    newName,
    setNewName,
    status,
    onCreate,

    /* действия над папкой */
    onRename,
    onDelete,

    /* панель */
    assignFolder,
    isAssignOpen: assignFolder !== null,
    openAssign,
    closeAssign,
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
    saveAssign,
  };
};
