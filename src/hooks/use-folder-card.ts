import { useCallback, useMemo } from "react";
import { useFolders, useWords, useWordsStore } from "../store";
import { useTabStatus } from "./use-tab-status";

export const useFolderCard = (folderName: string) => {
  const words = useWords();
  const folders = useFolders();

  const renameFolder = useWordsStore.use.renameFolder();
  const deleteFolder = useWordsStore.use.deleteFolder();
  const { push } = useTabStatus();

  const count = useMemo(
    () => words.filter((word) => word.folder === folderName).length,
    [folderName, words],
  );

  const folderExists = useCallback(
    (candidate: string) =>
      folders.includes(candidate) ||
      words.some((word) => word.folder === candidate),
    [folders, words],
  );

  const rename = useCallback(() => {
    const nextName = prompt("Новое название папки", folderName)?.trim();
    if (!nextName || nextName === folderName) return;

    if (folderExists(nextName)) {
      push({ kind: "bad", text: `Папка «${nextName}» уже есть.` });
      return;
    }

    renameFolder(folderName, nextName);
    push({
      kind: "ok",
      text: `Папка «${folderName}» переименована в «${nextName}».`,
    });
  }, [folderExists, folderName, push, renameFolder]);

  const remove = useCallback(() => {
    const confirmed = confirm(
      `Удалить папку «${folderName}»? Слова останутся, но без папки.`,
    );
    if (!confirmed) return;

    deleteFolder(folderName);
    push({ kind: "ok", text: `Папка «${folderName}» удалена.` });
  }, [deleteFolder, folderName, push]);

  return { count, rename, remove };
};
