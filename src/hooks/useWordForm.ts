import { useCallback, useState, type FormEvent } from "react";
import { WORDS_TEXT } from "../constants";
import { useWordsStore } from "../store";
import type { PushStatus } from "./useTabStatus";

export const useWordForm = (push: PushStatus) => {
  const addWord = useWordsStore.use.addWord();

  const [en, setEn] = useState("");
  const [ru, setRu] = useState("");
  const [folder, setFolder] = useState("");

  const onSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!en.trim() || !ru.trim()) return;

      const added = addWord(en, ru, folder);
      push(added ? null : { kind: "bad", text: WORDS_TEXT.dup });

      setEn("");
      setRu("");
      /* папку не сбрасываем: в неё обычно добавляют несколько слов подряд */
    },
    [addWord, en, folder, push, ru],
  );

  return { en, ru, folder, setEn, setRu, setFolder, onSubmit };
};
