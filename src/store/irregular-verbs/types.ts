import type { IrregularVerb, VerbDraft } from "../../types";

export type AddVerbResult = "ok" | "dupe" | "empty";
export type BulkAddResult = { added: number; dupes: number };

/** Стейт стора. Ровно одно поле: всё остальное — производные и действия. */
export type VerbsState = {
  verbs: IrregularVerb[];
};

export type VerbsActions = {
  addVerb: (draft: VerbDraft) => AddVerbResult;
  addMany: (rows: VerbDraft[]) => BulkAddResult;
  updateVerb: (id: string, draft: VerbDraft) => AddVerbResult;
  removeVerb: (id: string) => void;
  removeVerbs: (ids: string[]) => void;
  clearAll: () => void;
};

export type VerbsStore = VerbsState & VerbsActions;
