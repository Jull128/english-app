import { useCallback, useEffect, useState, type FormEvent } from "react";
import { WORDS_TEXT } from "../constants";
import { useWordsStore } from "../store";
import type { PushStatus } from "./useTabStatus";

export const useWordForm = (push: PushStatus, defaultFolder = "") => {
  const addWord = useWordsStore.use.addWord();

  const [en, setEn] = useState("");
  const [ru, setRu] = useState("");
  const [folder, setFolder] = useState(defaultFolder);

  /* Провалились в другую папку или вышли в корень — подставляем новую.
     Ручной ввод при этом сбрасывается: иначе слово уедет не туда,
     куда смотрит пользователь. */
  useEffect(() => {
    setFolder(defaultFolder);
  }, [defaultFolder]);

  const onSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      const nextEn = en.trim();
      const nextRu = ru.trim();
      if (!nextEn || !nextRu) return;

      const added = addWord(nextEn, nextRu, folder);
      push(added ? null : { kind: "bad", text: WORDS_TEXT.dup });

      setEn("");
      setRu("");
      /* папку не сбрасываем: в неё обычно добавляют несколько слов подряд */
    },
    [addWord, en, folder, push, ru],
  );

  return { en, ru, folder, setEn, setRu, setFolder, onSubmit };
};
