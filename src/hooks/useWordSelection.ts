import { useCallback, useEffect, useMemo, useState } from "react";
import { useWordsStore } from "../store";
import type { Word } from "../types";

export const useWordSelection = (visible: Word[]) => {
  const deleteWord = useWordsStore.use.deleteWord();
  const deleteWords = useWordsStore.use.deleteWords();

  const [selected, setSelected] = useState<Set<string>>(() => new Set());

  const visibleIds = useMemo(
    () => new Set(visible.map((w) => w.id)),
    [visible],
  );

  /* Отмечаем только то, что реально видно: иначе «Удалить выбранные (5)»
     удалит слова, скрытые фильтром */
  const activeIds = useMemo(
    () => Array.from(selected).filter((id) => visibleIds.has(id)),
    [selected, visibleIds],
  );

  const allChecked = visible.length > 0 && activeIds.length === visible.length;
  const someChecked = activeIds.length > 0 && activeIds.length < visible.length;

  /* Слова удалили/слились с Диском — подчищаем хвосты выделения.
     Если все id на месте, возвращаем тот же Set и не перерисовываемся. */
  useEffect(() => {
    setSelected((prev) => {
      if (prev.size === 0) return prev;

      const next = new Set<string>();
      prev.forEach((id) => {
        if (visibleIds.has(id)) next.add(id);
      });

      return next.size === prev.size ? prev : next;
    });
  }, [visibleIds]);

  const toggleOne = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allChecked) visible.forEach((w) => next.delete(w.id));
      else visible.forEach((w) => next.add(w.id));
      return next;
    });
  }, [allChecked, visible]);

  const clear = useCallback(() => setSelected(new Set()), []);

  const remove = useCallback(
    (w: Word) => {
      if (confirm("Удалить «" + w.en + "»?")) deleteWord(w.id);
    },
    [deleteWord],
  );

  const removeSelected = useCallback(() => {
    if (!activeIds.length) return;
    if (!confirm("Удалить выбранные слова: " + activeIds.length + "?")) return;

    deleteWords(activeIds);
    setSelected(new Set());
  }, [activeIds, deleteWords]);

  return {
    selected,
    count: activeIds.length,
    allChecked,
    someChecked,
    toggleOne,
    toggleAll,
    clear,
    remove,
    removeSelected,
  };
};
