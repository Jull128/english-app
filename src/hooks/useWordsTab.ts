import { useCallback, useMemo } from "react";
import { WORDS_TEXT } from "../constants";
import { useWords } from "../store";
import { useTabStatus } from "./useTabStatus";
import { useWordEditing } from "./useWordEditing";
import { useWordFiles } from "./useWordFiles";
import { useWordForm } from "./useWordForm";
import { useWordSelection } from "./useWordSelection";
import { useWordsView } from "./useWordsView";

export const useWordsTab = () => {
  const words = useWords();

  const { status, push, clear } = useTabStatus();
  const view = useWordsView();
  const selection = useWordSelection(view.visible);
  const editing = useWordEditing();
  const form = useWordForm(push);
  const files = useWordFiles(push);

  const { setFilter } = view;
  const clearSelection = selection.clear;

  /* Смена папки сбрасывает выделение: иначе счётчик «Удалить выбранные»
     относится к невидимым словам */
  const onFilterChange = useCallback(
    (next: string) => {
      setFilter(next);
      clearSelection();
    },
    [clearSelection, setFilter],
  );

  const { commit: commitDraft } = editing;

  const commitEdit = useCallback(
    (id: string) => {
      const result = commitDraft(id);
      if (result === "dupe") push({ kind: "bad", text: WORDS_TEXT.dup });
    },
    [commitDraft, push],
  );

  const emptyText = useMemo(
    () => (words.length === 0 ? WORDS_TEXT.emptyAll : WORDS_TEXT.emptyFolder),
    [words.length],
  );

  return {
    words,
    view: {
      filter: view.filter,
      names: view.names,
      counts: view.counts,
      noFolderCount: view.noFolderCount,
      visible: view.visible,
      onFilterChange,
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
