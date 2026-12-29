import { useVerbsStore, useWordsStore } from "../../store";

/** Снимок текущего скоупа + глаголы для выгрузки на Диск.
    Сторы читаем через getState(), чтобы не подписываться и не ререндерить. */
export const takeDictionarySnapshot = () => {
  const { data, scope } = useWordsStore.getState();
  const current = data[scope] ?? { words: [], folders: [] };

  return {
    words: current.words,
    folders: current.folders,
    verbs: useVerbsStore.getState().verbs,
    updatedAt: Date.now(),
  };
};
