import { useCallback, useEffect, useMemo, useState } from "react";
import { useWordsStore } from "../store";
import type { Word } from "../types";
import { useSaveCloudMutation } from "~/api";

export const useWordSelection = (visible: Word[]) => {
  const { mutateAsync: saveCloud } = useSaveCloudMutation();
  const deleteWords = useWordsStore.use.deleteWords();

  const [selected, setSelected] = useState<Set<string>>(() => new Set());

  const visibleIds = useMemo(
    () => new Set(visible.map((w) => w.id)),
    [visible],
  );

  /* Слово исчезло (удалено, сменилась папка или поиск) — убираем его id.
     Возвращаем prev, если ничего не изменилось: иначе лишний ререндер */
  useEffect(() => {
    setSelected((prev) => {
      if (prev.size === 0) {
        return prev;
      }

      const next = new Set<string>();
      for (const id of prev) if (visibleIds.has(id)) next.add(id);

      return next.size === prev.size ? prev : next;
    });
  }, [visibleIds]);

  const toggleOne = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  /* выбранные из числа видимых — именно они попадают в «Удалить выбранные» */
  const activeIds = useMemo(
    () => Array.from(selected).filter((id) => visibleIds.has(id)),
    [selected, visibleIds],
  );

  const toggleAll = useCallback(() => {
    setSelected((prev) => {
      const allChecked =
        visible.length > 0 && visible.every((w) => prev.has(w.id));
      if (allChecked) {
        return new Set<string>();
      }

      return new Set(visible.map((w) => w.id));
    });
  }, [visible]);

  const clear = useCallback(() => setSelected(new Set<string>()), []);

  const remove = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) {
        return;
      }

      deleteWords(ids);
      setSelected((prev) => {
        const next = new Set(prev);
        for (const id of ids) {
          next.delete(id);
        }
        return next;
      });
      saveCloud();
    },
    [deleteWords],
  );

  return { selected, activeIds, toggleOne, toggleAll, clear, remove };
};
