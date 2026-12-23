import { useCallback, useState, type KeyboardEvent } from "react";
import { EMPTY_DRAFT } from "../constants";
import { useWordsStore } from "../store";
import type { Word } from "../types/word";

export type WordDraft = { en: string; ru: string; folder: string };

/** ok — сохранили; empty — нечего сохранять (поля пустые); dupe — пара уже есть. */
export type CommitResult = "ok" | "empty" | "dupe";

export const useWordEditing = () => {
  const updateWord = useWordsStore.use.updateWord();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<WordDraft>({ ...EMPTY_DRAFT });

  const start = useCallback((w: Word) => {
    setEditingId(w.id);
    setDraft({ en: w.en, ru: w.ru, folder: w.folder });
  }, []);

  const cancel = useCallback(() => {
    setEditingId(null);
    setDraft({ ...EMPTY_DRAFT });
  }, []);

  const setField = useCallback((field: keyof WordDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }, []);

  const commit = useCallback(
    (id: string): CommitResult => {
      const en = draft.en.trim();
      const ru = draft.ru.trim();

      if (!en || !ru) {
        cancel();
        return "empty";
      }

      const ok = updateWord(id, { en, ru, folder: draft.folder });
      if (ok) {
        cancel();
        return "ok";
      }

      /* Не дубликат — значит просто нечего менять: закрываем, как раньше */
      if (
        draft.en === (draft.en.trim() as string) &&
        draft.folder === draft.folder.trim()
      ) {
        cancel();
        return "ok";
      }

      return "dupe";
    },
    [cancel, draft, updateWord],
  );

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>, id: string) => {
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
