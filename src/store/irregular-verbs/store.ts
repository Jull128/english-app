import { create } from "zustand";
import type { StateCreator } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";
import { STORAGE_KEYS } from "../../constants";
import { createSelectors } from "../../shared";
import { sanitizeVerbs } from "../../utils";
import { action } from "./actions";
import { IRREGULAR_VERBS_INITIAL_STATE } from "./state";
import type { VerbsState, VerbsStore } from "./types";

const middlewares = (stateCreator: StateCreator<VerbsStore>) =>
  devtools(
    persist(stateCreator, {
      name: STORAGE_KEYS.verbsStore,
      storage: createJSONStorage(() => localStorage),
      version: 1,
      merge: (persisted, current) => ({
        ...current,
        verbs: sanitizeVerbs(
          (persisted as Partial<VerbsState> | undefined)?.verbs,
        ),
      }),
    }),
    { name: "verbsStore" },
  );

const storeCreator = middlewares((set) => ({
  ...IRREGULAR_VERBS_INITIAL_STATE,
  ...action(set),
}));

const useStore = create(storeCreator);

export const useVerbsStore = createSelectors(useStore);
