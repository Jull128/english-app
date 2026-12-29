import { useCallback, useMemo, useState } from "react";
import { requestOpenFolder } from "../lib";
import { useWords } from "../store";

type Params = {
  folderName: string;
  /** переключить вкладку на «Слова» */
  onOpenWords?: () => void;
};

export const useFolderWords = ({ folderName, onOpenWords }: Params) => {
  const words = useWords();
  const [query, setQuery] = useState("");

  const folderWords = useMemo(
    () => words.filter((word) => word.folder === folderName),
    [folderName, words],
  );

  const visibleWords = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return folderWords;

    return folderWords.filter(
      (word) =>
        word.en.toLocaleLowerCase().includes(needle) ||
        word.ru.toLocaleLowerCase().includes(needle),
    );
  }, [folderWords, query]);

  const openInWordsTab = useCallback(() => {
    requestOpenFolder(folderName);
    onOpenWords?.();
  }, [folderName, onOpenWords]);

  return {
    total: folderWords.length,
    visibleWords,
    query,
    setQuery,
    openInWordsTab,
  };
};
