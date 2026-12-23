import type { Procedure } from "../../shared";
import type { Scope, ScopeData, Word } from "../../types";

export type NewPair = { en: string; ru: string };

export type WordPatch = Partial<Pick<Word, "en" | "ru" | "folder">>;

export type AddPairsResult = { added: number; dupes: number };
export type MergeFromCloudResult = { added: number; folders: number };
export type AssignResult = { added: number; removed: number };

export interface WordsState {
  scope: Scope;
  data: Record<Scope, ScopeData>;
}

export type SetScope = (scope: Scope) => void;
export type AddWord = (en: string, ru: string, folder: string) => boolean;
export type AddPairs = (pairs: NewPair[], folder: string) => AddPairsResult;
export type UpdateWord = (id: string, patch: WordPatch) => boolean;
export type DeleteWord = (id: string) => void;
export type DeleteWords = (ids: string[]) => void;
export type MergeFromImport = (raw: unknown[]) => number;
export type MergeFromCloud = (
  rawWords: unknown[],
  rawFolders: string[],
) => MergeFromCloudResult;
export type RecordAnswer = (id: string, correct: boolean) => void;
export type AddFolder = (name: string) => boolean;
export type EnsureFolder = AddFolder;
export type AssignToFolder = (folder: string, ids: string[]) => AssignResult;
export type RenameFolder = (from: string, to: string) => void;
export type DeleteFolder = (name: string) => void;
export type SetWordsFolder = (ids: string[], folder: string) => void;
export type DropScopes = (scopes: Scope[]) => void;
export type Reset = Procedure;

export interface WordsActions {
  setScope: SetScope;
  addWord: AddWord;
  addPairs: AddPairs;
  updateWord: UpdateWord;
  deleteWord: DeleteWord;
  deleteWords: DeleteWords;
  mergeFromImport: MergeFromImport;
  mergeFromCloud: MergeFromCloud;
  recordAnswer: RecordAnswer;
  ensureFolder: EnsureFolder;
  addFolder: AddFolder;
  assignToFolder: AssignToFolder;
  renameFolder: RenameFolder;
  deleteFolder: DeleteFolder;
  setWordsFolder: SetWordsFolder;
  reset: Reset;
  clearScope: Procedure;
  dropScopes: DropScopes;
  clearAllData: Procedure;
}

export interface WordsStore extends WordsState, WordsActions {}
