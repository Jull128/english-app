import { useCallback, useMemo, useState } from "react";
import type { IrregularVerb } from "../types";

/** Поиск по всем четырём полям: любой форме и переводу. */
export const useVerbsSearch = (verbs: IrregularVerb[]) => {
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return verbs;

    return verbs.filter((v) =>
      [v.base, v.past, v.participle, v.ru].some((field) =>
        field.toLocaleLowerCase().includes(q),
      ),
    );
  }, [verbs, query]);

  const clearQuery = useCallback(() => setQuery(""), []);

  return { query, setQuery, clearQuery, visible };
};
