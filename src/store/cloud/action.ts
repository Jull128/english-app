import type { SetStoreState } from "../../shared";
import { INITIAL_STATE } from "./state";
import type { CloudActions, CloudStore, SetCloudState, SetUser } from "./types";

export const action = (set: SetStoreState<CloudStore>): CloudActions => {
  const setUser: SetUser = (user) => {
    set((state) => ({ ...state, user }));
  };

  const setCloudState: SetCloudState = (cloudState) => {
    set((state) => ({ ...state, cloudState }));
  };

  const clearAllData = () => {
    set((state) => ({ ...state, ...INITIAL_STATE }));
  };

  return { setUser, setCloudState, clearAllData };
};
