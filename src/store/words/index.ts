export { useWordsStore } from "./store";
export {
  selectFolders,
  selectIsEmpty,
  selectScopeData,
  selectWords,
  useFolders,
  useIsWordsEmpty,
  useWords,
} from "./selectors";
export { EMPTY_SCOPE_DATA, WORDS_INITIAL_STATE } from "./state";
export type {
  AddPairsResult,
  MergeFromCloud,
  MergeFromCloudResult,
  NewPair,
  WordPatch,
  WordsActions,
  WordsState,
  WordsStore,
} from "./types";
