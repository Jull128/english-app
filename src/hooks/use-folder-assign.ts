import { useCallback, useMemo, useState } from "react";
import { useWords, useWordsStore } from "../store";
import { usePageStore } from "../store/page";
import { useTabStatus } from "./use-tab-status";

export const useFolderAssign = () => {
  const words = useWords();
  const assignToFolder = useWordsStore.use.assignToFolder();

  const folderName = usePageStore.use.assignFolder();
  const closePanel = usePageStore.use.closeAssign();
  const { push } = useTabStatus();

  const [query, setQuery] = useState("");

  /* Панель монтируется заново на каждую папку (key={folderName} в FoldersPage),
     поэтому предвыбор считается один раз в инициализаторе — эффект, который
     сбрасывал бы отметки при каждом изменении списка слов, не нужен. */
  const [checkedIds, setCheckedIds] = useState<Set<string>>(
    () =>
      new Set(
        words
          .filter((word) => word.folder === folderName)
          .map((word) => word.id),
      ),
  );

  const visibleWords = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return words;

    return words.filter(
      (word) =>
        word.en.toLocaleLowerCase().includes(needle) ||
        word.ru.toLocaleLowerCase().includes(needle),
    );
  }, [query, words]);

  const visibleIds = useMemo(
    () => new Set(visibleWords.map((word) => word.id)),
    [visibleWords],
  );

  /* Отметки скрытых поиском слов не теряются: они остаются в checkedIds,
     но в счётчик и в «Выбрать все» не попадают */
  const activeCheckedIds = useMemo(
    () => Array.from(checkedIds).filter((id) => visibleIds.has(id)),
    [checkedIds, visibleIds],
  );

  const allChecked =
    visibleWords.length > 0 && activeCheckedIds.length === visibleWords.length;

  const someChecked =
    activeCheckedIds.length > 0 &&
    activeCheckedIds.length < visibleWords.length;

  const toggle = useCallback((id: string) => {
    setCheckedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    setCheckedIds((previous) => {
      const everyChecked =
        visibleWords.length > 0 &&
        visibleWords.every((word) => previous.has(word.id));

      if (everyChecked) {
        /* снимаем только видимые — скрытые поиском остаются отмеченными */
        const next = new Set(previous);
        for (const word of visibleWords) next.delete(word.id);
        return next;
      }

      const next = new Set(previous);
      for (const word of visibleWords) next.add(word.id);
      return next;
    });
  }, [visibleWords]);

  const clearChecked = useCallback(() => setCheckedIds(new Set<string>()), []);

  /* Отмеченные — в папку, снятые — из папки. Слова этой папки, скрытые
     поиском, дописываем в keep: assignToFolder снимает папку со всех,
     кого нет в списке, а фильтр не должен влиять на результат. */
  const save = useCallback(() => {
    if (!folderName) return;

    const keep = new Set(activeCheckedIds);
    for (const word of words) {
      if (word.folder === folderName && !visibleIds.has(word.id)) {
        keep.add(word.id);
      }
    }

    const { added, removed } = assignToFolder(folderName, Array.from(keep));

    push({
      kind: "ok",
      text: `Папка «${folderName}»: добавлено слов ${added}, убрано ${removed}.`,
    });

    closePanel();
  }, [
    activeCheckedIds,
    assignToFolder,
    closePanel,
    folderName,
    push,
    visibleIds,
    words,
  ]);

  return {
    folderName,
    query,
    setQuery,
    visibleWords,
    checkedIds,
    activeCheckedIds,
    allChecked,
    someChecked,
    toggle,
    toggleAll,
    clearChecked,
    save,
    closePanel,
  };
};
