import { GUEST_SCOPE, STORAGE_KEYS } from "../../constants";
import { parseFolders, parseWords } from "../../lib";
import type { Scope, ScopeData } from "../../types";
import type { WordsState } from "./types";

export const EMPTY_SCOPE_DATA: ScopeData = { words: [], folders: [] };

export const WORDS_INITIAL_STATE: WordsState = {
  scope: GUEST_SCOPE,
  data: { [GUEST_SCOPE]: EMPTY_SCOPE_DATA },
};

/* Разовый перенос из старых ключей words.v2:<scope>. Срабатывает только на
   первом запуске: дальше стор живёт в одном ключе words-store.v1. */
function readLegacy(scope: string): ScopeData | null {
  try {
    const w = localStorage.getItem(STORAGE_KEYS.legacyWords(scope));
    const f = localStorage.getItem(STORAGE_KEYS.legacyFolders(scope));
    if (!w && !f) return null;

    return {
      words: parseWords(w ? JSON.parse(w) : null),
      folders: parseFolders(f ? JSON.parse(f) : null),
    };
  } catch {
    return null;
  }
}

export function createInitialState(): WordsState {
  const data: Record<Scope, ScopeData> = {};

  for (const scope of [GUEST_SCOPE]) {
    const legacy = readLegacy(scope);
    if (legacy) data[scope] = legacy;
  }

  return {
    ...WORDS_INITIAL_STATE,
    data: Object.keys(data).length ? data : { ...WORDS_INITIAL_STATE.data },
  };
}
