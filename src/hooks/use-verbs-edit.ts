import { useCallback, useState, type KeyboardEvent } from "react";
import type { IrregularVerb, VerbDraft } from "../types";

type UpdateResult = "ok" | "dupe" | "empty";

const EMPTY: VerbDraft = { base: "", past: "", participle: "", ru: "" };

export const useVerbsEdit = (
  updateVerb: (id: string, draft: VerbDraft) => UpdateResult,
) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<VerbDraft>(EMPTY);

  const start = useCallback((verb: IrregularVerb) => {
    setEditingId(verb.id);
    setDraft({
      base: verb.base,
      past: verb.past,
      participle: verb.participle,
      ru: verb.ru,
    });
  }, []);

  const cancel = useCallback(() => {
    setEditingId(null);
    setDraft(EMPTY);
  }, []);

  const setField = useCallback((field: keyof VerbDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }, []);

  /* Возвращает результат, чтобы страница показала статус;
     при ошибке правка остаётся открытой */
  const commit = useCallback(
    (id: string): UpdateResult => {
      const result = updateVerb(id, draft);
      if (result === "ok") {
        setEditingId(null);
        setDraft(EMPTY);
      }
      return result;
    },
    [draft, updateVerb],
  );

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>, id: string): void => {
      if (e.key === "Enter") {
        e.preventDefault();
        commit(id);
      }
      if (e.key === "Escape") cancel();
    },
    [cancel, commit],
  );

  return { editingId, draft, start, cancel, setField, commit, onKeyDown };
};
