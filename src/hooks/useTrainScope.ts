import { useEffect, useMemo, useState } from "react";
import { folderCounts, folderNames, inScope, NO_FOLDER } from "../lib";
import { useWordsStore } from "../store";
import { EMPTY_SCOPE_DATA } from "../store";

export const useTrainScope = () => {
  const scopeKey = useWordsStore.use.scope();
  const data = useWordsStore.use.data();

  const { words, folders } = data[scopeKey] ?? EMPTY_SCOPE_DATA;

  const [scope, setScope] = useState("");

  const names = useMemo(() => folderNames(folders, words), [folders, words]);
  const counts = useMemo(() => folderCounts(words), [words]);
  const noFolderCount = useMemo(
    () => words.filter((w) => !w.folder).length,
    [words],
  );

  const pool = useMemo(
    () => words.filter((w) => inScope(w, scope)),
    [words, scope],
  );

  /* папку могли удалить, пока вкладка была открыта */
  useEffect(() => {
    if (scope && scope !== NO_FOLDER && !names.includes(scope)) setScope("");
  }, [scope, names]);

  return {
    words,
    scope,
    setScope,
    names,
    counts,
    noFolderCount,
    pool,
    empty: pool.length === 0,
    fewWords: pool.length > 0 && pool.length < 4,
  };
};
