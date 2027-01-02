import { useCallback, useMemo } from "react";
import { WORDS_TEXT } from "../constants";
import { NO_FOLDER } from "../lib";
import { useWords } from "../store";
import { useTabStatus } from "./use-tab-status";
import { useWordEditing } from "./use-word-editing";
import { useWordFiles } from "./use-word-files";
import { useWordForm } from "./use-word-form";
import { useWordSelection } from "./use-word-selection";
import { useWordsView } from "./use-words-view";

export const useWordsTab = () => {
  const words = useWords();

  const { status, push, clear } = useTabStatus();
  const view = useWordsView();
  const selection = useWordSelection(view.visible);
  const editing = useWordEditing();

  /* Новая пара сразу попадает в открытую папку.
     Для «Без папки» (NO_FOLDER) папку не подставляем — там её и нет. */
  const formFolder =
    view.openedFolder && view.openedFolder !== NO_FOLDER
      ? view.openedFolder
      : "";
  const form = useWordForm(push, formFolder);

  const files = useWordFiles(push, formFolder);

  const { clear: clearSelection } = selection;
  const { enter, leave, setQuery, setViewMode } = view;

  /* Выделение сбрасывается при любом движении по словарю:
     иначе счётчик «Удалить выбранные» относится к невидимым словам */
  const onEnter = useCallback(
    (name: string) => {
      enter(name);
      clearSelection();
    },
    [enter, clearSelection],
  );

  const onLeave = useCallback(() => {
    leave();
    clearSelection();
  }, [leave, clearSelection]);

  const onQueryChange = useCallback(
    (next: string) => {
      setQuery(next);
      clearSelection();
    },
    [setQuery, clearSelection],
  );

  /* Переключение карточек/списка состав слов не меняет — выделение живое */
  const { commit: commitDraft } = editing;

  const commitEdit = useCallback(
    (id: string) => {
      const result = commitDraft(id);
      if (result === "dupe") push({ kind: "bad", text: WORDS_TEXT.dup });
    },
    [commitDraft, push],
  );

  const emptyText = useMemo(() => {
    if (words.length === 0) return WORDS_TEXT.emptyAll;
    if (view.query.trim()) return WORDS_TEXT.emptySearch;
    if (view.isInside) return WORDS_TEXT.emptyFolder;
    return WORDS_TEXT.emptyAll;
  }, [words.length, view.query, view.isInside]);

  return {
    words,

    view: {
      /* навигация по папкам */
      openedFolder: view.openedFolder,
      isInside: view.isInside,
      folderLabel: view.folderLabel,
      folderTiles: view.folderTiles,
      noFolderCount: view.noFolderCount,
      enter: onEnter,
      leave: onLeave,

      /* поиск */
      query: view.query,
      onQueryChange,

      /* режим показа */
      viewMode: view.viewMode,
      setViewMode,
      modes: view.modes,

      /* данные */
      visible: view.visible,
      scopeCount: view.scopeCount,
      total: view.total,
    },

    selection,
    editing: { ...editing, commit: commitEdit },
    form,
    files,
    status,
    clearStatus: clear,
    emptyText,
  };
};
