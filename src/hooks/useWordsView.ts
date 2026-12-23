import { useCallback, useEffect, useMemo, useState } from "react";
import { FILTER_ALL } from "../constants";
import { byFolder, folderCounts, folderNames, NO_FOLDER } from "../lib/words";
import { useFolders, useWords } from "../store/words";

export const useWordsView = () => {
  const words = useWords();
  const folders = useFolders();

  const [filter, setFilter] = useState<string>(FILTER_ALL);

  const names = useMemo(() => folderNames(folders, words), [folders, words]);
  const counts = useMemo(() => folderCounts(words), [words]);
  const noFolderCount = useMemo(
    () => words.filter((w) => !w.folder).length,
    [words],
  );
  const visible = useMemo(() => byFolder(words, filter), [words, filter]);

  /* Папку переименовали или удалили из другой вкладки — фильтр бы повис */
  useEffect(() => {
    if (!filter || filter === NO_FOLDER) return;
    if (!names.includes(filter)) setFilter(FILTER_ALL);
  }, [filter, names]);

  const resetFilter = useCallback(() => setFilter(FILTER_ALL), []);

  return {
    filter,
    setFilter,
    resetFilter,
    names,
    counts,
    noFolderCount,
    visible,
  };
};
