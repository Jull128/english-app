import { create, type StateCreator } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";
import { STORAGE_KEYS } from "../../constants";
import { createSelectors, resetOnLogout } from "../../shared/store";
import { action } from "./action";
import { INITIAL_STATE } from "./state";
import type { CloudStore } from "./types";

const middlewares = (stateCreator: StateCreator<CloudStore>) =>
  devtools(
    persist(stateCreator, {
      name: STORAGE_KEYS.cloudStore,
      storage: createJSONStorage(() => localStorage),
      version: 1,

      /* cloudState не сохраняем: после перезагрузки он всё равно
         пересчитывается по наличию токена и ответу Диска */
      partialize: (state) => ({ user: state.user }),
    }),
  );

const storeCreator = middlewares((set) => ({
  ...INITIAL_STATE,
  ...action(set),
}));

const useStore = create(storeCreator);

/* cloudState живёт только в памяти: при загрузке с persisted user
   он должен стать signedOut, а не «готово» из прошлой сессии */
useStore.setState({ cloudState: INITIAL_STATE.cloudState });

resetOnLogout(useStore);

export const useCloudStore = createSelectors(useStore);
