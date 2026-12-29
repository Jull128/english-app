import { useEffect, useMemo } from "react";
import { folderNames } from "../lib";
import { useFolders, useWords } from "../store";
import { usePageStore } from "../store/page";

/** Какая папка открыта во вкладке «Папки» и сброс, если её удалили. */
export const useOpenedFolder = () => {
  const words = useWords();
  const folders = useFolders();

  const openedFolder = usePageStore.use.openedFolder();
  const openFolder = usePageStore.use.openFolder();
  const closeFolder = usePageStore.use.closeFolder();

  const names = useMemo(() => folderNames(folders, words), [folders, words]);

  useEffect(() => {
    if (openedFolder && !names.includes(openedFolder)) {
      closeFolder();
    }
  }, [closeFolder, names, openedFolder]);

  return { openedFolder, openFolder, closeFolder };
};
