import { useCallback, useState, type FormEvent } from "react";
import { useFolders, useWords, useWordsStore } from "../store";
import { useTabStatus } from "./use-tab-status";

export const useFolderCreate = () => {
  const words = useWords();
  const folders = useFolders();
  const addFolder = useWordsStore.use.addFolder();
  const { push } = useTabStatus();

  const [name, setName] = useState("");

  const onSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const nextName = name.trim();
      if (!nextName) {
        return;
      }

      const alreadyExists =
        folders.includes(nextName) ||
        words.some((word) => word.folder === nextName);

      if (alreadyExists) {
        push({ kind: "bad", text: `Папка «${nextName}» уже есть.` });
        return;
      }

      addFolder(nextName);
      setName("");
      push({ kind: "ok", text: `Папка «${nextName}» создана.` });
    },
    [addFolder, folders, name, push, words],
  );

  return { name, setName, onSubmit };
};
