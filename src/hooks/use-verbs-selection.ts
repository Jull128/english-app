import { useCallback, useEffect, useMemo, useState } from "react";
import type { IrregularVerb } from "../types";
import { useVerbsStore } from "~/store";

export const useVerbsSelection = (visible: IrregularVerb[]) => {
  const removeVerbs = useVerbsStore.use.removeVerbs();
  const [selected, setSelected] = useState<Set<string>>(() => new Set());

  const visibleIds = useMemo(
    () => new Set(visible.map((v) => v.id)),
    [visible],
  );

  /* глагол удалили или он скрыт поиском — убираем id из выделения */
  useEffect(() => {
    setSelected((prev) => {
      if (prev.size === 0) return prev;

      const next = new Set<string>();
      for (const id of prev) if (visibleIds.has(id)) next.add(id);

      return next.size === prev.size ? prev : next;
    });
  }, [visibleIds]);

  const activeIds = useMemo(
    () => Array.from(selected).filter((id) => visibleIds.has(id)),
    [selected, visibleIds],
  );

  const allChecked = visible.length > 0 && activeIds.length === visible.length;
  const someChecked = activeIds.length > 0 && activeIds.length < visible.length;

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
      const all = visible.length > 0 && visible.every((v) => prev.has(v.id));
      if (all) return new Set<string>();

      return new Set(visible.map((v) => v.id));
    });
  }, [visible]);

  const clear = useCallback(() => setSelected(new Set<string>()), []);

  const remove = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;

      removeVerbs(ids);
      setSelected((prev) => {
        const next = new Set(prev);
        for (const id of ids) next.delete(id);
        return next;
      });
    },
    [removeVerbs],
  );

  return {
    selected,
    activeIds,
    allChecked,
    someChecked,
    toggleOne,
    toggleAll,
    clear,
    remove,
  };
};
