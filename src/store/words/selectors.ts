import { EMPTY_SCOPE_DATA } from "./state";
import { useWordsStore } from "./store";
import type { ScopeData, Word } from "../../types/word";
import type { WordsStore } from "./types";

export const selectScopeData = (state: WordsStore): ScopeData =>
  state.data[state.scope] ?? EMPTY_SCOPE_DATA;

export const selectWords = (state: WordsStore): Word[] =>
  selectScopeData(state).words;

export const selectFolders = (state: WordsStore): string[] =>
  selectScopeData(state).folders;

export const selectIsEmpty = (state: WordsStore): boolean =>
  selectScopeData(state).words.length === 0;

/* Готовые хуки для ui и для хуков-надстроек */
export const useWords = (): Word[] => useWordsStore(selectWords);
export const useFolders = (): string[] => useWordsStore(selectFolders);
export const useIsWordsEmpty = (): boolean => useWordsStore(selectIsEmpty);
