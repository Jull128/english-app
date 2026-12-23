import { create, type StateCreator } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";
import { STORAGE_KEYS } from "../../constants";
import { createSelectors, onTokenLost } from "../../shared";
import { action } from "./action";
import { createInitialState } from "./state";
import type { WordsStore } from "./types";

const middlewares = (stateCreator: StateCreator<WordsStore>) =>
  devtools(
    persist(stateCreator, {
      name: STORAGE_KEYS.wordsStore,
      storage: createJSONStorage(() => localStorage),
      version: 1,

      /* Функции не сериализуем: в localStorage уходят только данные */
      partialize: (state) => ({ scope: state.scope, data: state.data }),
    }),
  );

const storeCreator = middlewares((set) => ({
  ...createInitialState(),
  ...action(set),
}));

const useStore = create(storeCreator);

/* Выход из аккаунта: сносим скоупы не-гостя.
   clearAllData() здесь не годится — он убьёт и гостевые слова. */
onTokenLost(() => {
  const { scope, dropScopes } = useStore.getState();
  if (scope !== "guest") dropScopes([scope]);
});

export const useWordsStore = createSelectors(useStore);
