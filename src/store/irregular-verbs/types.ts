import type { IrregularVerb, VerbDraft } from "../../types";

export type AddVerbResult = "ok" | "dupe" | "empty";
export type BulkAddResult = { added: number; dupes: number };

export type VerbsState = {
  verbs: IrregularVerb[];
};

export type VerbsActions = {
  addVerb: (draft: VerbDraft) => AddVerbResult;
  addMany: (rows: VerbDraft[]) => BulkAddResult;
  updateVerb: (id: string, draft: VerbDraft) => AddVerbResult;
  removeVerb: (id: string) => void;
  removeVerbs: (ids: string[]) => void;
  mergeFromCloud: (raw: unknown) => BulkAddResult;
  clearAll: () => void;
};

export type VerbsStore = VerbsState & VerbsActions;
