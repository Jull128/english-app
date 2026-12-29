import { useMemo } from "react";
import { folderNames } from "../lib";
import { useFolders, useWords } from "../store";

/** Только список имён — для контейнера. Счётчики и действия живут в карточке. */
export const useFolderList = () => {
  const words = useWords();
  const folders = useFolders();

  const names = useMemo(() => folderNames(folders, words), [folders, words]);

  return { names, isEmpty: names.length === 0 };
};
