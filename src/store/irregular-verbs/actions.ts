import type { SetStoreState } from "../../shared";
import {
  isVerbFilled,
  newVerbId,
  sanitizeVerbs,
  toVerbDraft,
  verbKey,
} from "../../utils";
import type {
  AddVerbResult,
  BulkAddResult,
  VerbsActions,
  VerbsStore,
} from "./types";

export const action = (set: SetStoreState<VerbsStore>): VerbsActions => {
  const addVerb: VerbsActions["addVerb"] = (raw) => {
    const draft = toVerbDraft(raw);
    if (!isVerbFilled(draft)) return "empty";

    let result: AddVerbResult = "ok";

    set((state) => {
      const key = verbKey(draft);
      if (state.verbs.some((v) => verbKey(v) === key)) {
        result = "dupe";
        return state;
      }

      return {
        ...state,
        verbs: [...state.verbs, { id: newVerbId(), ...draft }],
      };
    });

    return result;
  };

  const addMany: VerbsActions["addMany"] = (rows) => {
    const result: BulkAddResult = { added: 0, dupes: 0 };

    set((state) => {
      const verbs = [...state.verbs];
      const seen = new Set(verbs.map((v) => verbKey(v)));

      for (const raw of rows) {
        const draft = toVerbDraft(raw);
        if (!isVerbFilled(draft)) continue;

        const key = verbKey(draft);
        if (seen.has(key)) {
          result.dupes += 1;
          continue;
        }

        seen.add(key);
        verbs.push({ id: newVerbId(), ...draft });
        result.added += 1;
      }

      return result.added > 0 ? { ...state, verbs } : state;
    });

    return result;
  };

  const updateVerb: VerbsActions["updateVerb"] = (id, raw) => {
    const draft = toVerbDraft(raw);
    if (!isVerbFilled(draft)) return "empty";

    let result: AddVerbResult = "ok";

    set((state) => {
      if (!state.verbs.some((v) => v.id === id)) return state;

      const key = verbKey(draft);
      if (state.verbs.some((v) => v.id !== id && verbKey(v) === key)) {
        result = "dupe";
        return state;
      }

      return {
        ...state,
        verbs: state.verbs.map((v) => (v.id === id ? { ...v, ...draft } : v)),
      };
    });

    return result;
  };

  const removeVerb: VerbsActions["removeVerb"] = (id) => {
    set((state) => {
      const verbs = state.verbs.filter((v) => v.id !== id);
      return verbs.length === state.verbs.length ? state : { ...state, verbs };
    });
  };

  const removeVerbs: VerbsActions["removeVerbs"] = (ids) => {
    const drop = new Set<string>(ids);

    set((state) => {
      const verbs = state.verbs.filter((v) => !drop.has(v.id));
      return verbs.length === state.verbs.length ? state : { ...state, verbs };
    });
  };

  const clearAll: VerbsActions["clearAll"] = () => {
    set((state) => ({ ...state, verbs: [] }));
  };

  const mergeFromCloud: VerbsActions["mergeFromCloud"] = (raw) => {
    const incoming = sanitizeVerbs(raw);
    const result: BulkAddResult = { added: 0, dupes: 0 };

    set((state) => {
      const verbs = [...state.verbs];
      const seenKeys = new Set(verbs.map((verb) => verbKey(verb)));
      const usedIds = new Set(verbs.map((verb) => verb.id));

      for (const verb of incoming) {
        const key = verbKey(verb);

        if (seenKeys.has(key)) {
          result.dupes += 1;
          continue;
        }

        /* id из файла мог совпасть с чужим локальным — тогда берём новый */
        const id = usedIds.has(verb.id) ? newVerbId() : verb.id;
        seenKeys.add(key);
        usedIds.add(id);

        verbs.push({ ...verb, id });
        result.added += 1;
      }

      return result.added > 0 ? { ...state, verbs } : state;
    });

    return result;
  };

  return {
    addVerb,
    addMany,
    updateVerb,
    removeVerb,
    removeVerbs,
    clearAll,
    mergeFromCloud,
  };
};
