import { useCallback, useMemo } from "react";
import { useTabStatus } from "./use-tab-status";
import { useVerbsEdit } from "./use-verbs-edit";
import { useVerbsSearch } from "./use-verbs-search";
import { useVerbsSelection } from "./use-verbs-selection";
import { useVerbsStore } from "../store";

export type VerbEditState = {
  id: string | null;
  draft: {
    base: string;
    past: string;
    participle: string;
    ru: string;
  };
  setField: (
    field: "base" | "past" | "participle" | "ru",
    value: string,
  ) => void;
  start: (verb: import("../types").IrregularVerb) => void;
  commit: (id: string) => void;
  cancel: () => void;
  onKeyDown: (
    e: import("react").KeyboardEvent<HTMLInputElement>,
    id: string,
  ) => void;
};

export const useVerbsPage = () => {
  const verbs = useVerbsStore.use.verbs();

  const updateVerb = useVerbsStore.use.updateVerb();
  const removeVerb = useVerbsStore.use.removeVerb();

  const { status, push, clear } = useTabStatus();

  const search = useVerbsSearch(verbs);
  const selection = useVerbsSelection(search.visible);
  const editing = useVerbsEdit(updateVerb);

  /* Смена запроса меняет состав списка — выделение сбрасываем,
     иначе счётчик «Удалить выбранные» относится к скрытым глаголам */
  const { setQuery: setSearchQuery } = search;
  const clearSelection = selection.clear;

  const onQueryChange = useCallback(
    (next: string) => {
      setSearchQuery(next);
      clearSelection();
    },
    [clearSelection, setSearchQuery],
  );

  const { commit: commitDraft } = editing;

  const commitEdit = useCallback(
    (id: string) => {
      const result = commitDraft(id);

      if (result === "empty") {
        push({ kind: "bad", text: "Заполните все четыре поля." });
        return;
      }

      if (result === "dupe") {
        push({ kind: "bad", text: "Такой глагол уже есть." });
        return;
      }

      push({ kind: "ok", text: "Изменения сохранены." });
    },
    [commitDraft, push],
  );

  const removeOne = useCallback(
    (id: string) => {
      removeVerb(id);
      push({ kind: "ok", text: "Глагол удалён." });
    },
    [push, removeVerb],
  );

  const removeSelected = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;

      selection.remove(ids);
      push({ kind: "ok", text: "Удалено глаголов: " + ids.length + "." });
    },
    [push, selection],
  );

  const edit = useMemo<VerbEditState>(
    () => ({
      id: editing.editingId,
      draft: editing.draft,
      setField: editing.setField,
      start: editing.start,
      commit: commitEdit,
      cancel: editing.cancel,
      onKeyDown: editing.onKeyDown,
    }),
    [
      commitEdit,
      editing.cancel,
      editing.draft,
      editing.editingId,
      editing.onKeyDown,
      editing.setField,
      editing.start,
    ],
  );

  const emptyText = useMemo(() => {
    if (verbs.length === 0) {
      return "Пока пусто. Добавьте первый глагол в форме выше или загрузите список из файла.";
    }
    if (search.query.trim()) return "Ничего не найдено.";
    return "Список пуст.";
  }, [search.query, verbs.length]);

  return {
    total: verbs.length,
    visible: search.visible,

    query: search.query,
    onQueryChange,

    edit,

    selection: {
      selected: selection.selected,
      activeIds: selection.activeIds,
      allChecked: selection.allChecked,
      someChecked: selection.someChecked,
      toggleOne: selection.toggleOne,
      toggleAll: selection.toggleAll,
      clear: selection.clear,
      remove: removeSelected,
    },

    removeOne,
    emptyText,

    status,
    clearStatus: clear,
  };
};
