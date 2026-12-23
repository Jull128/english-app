import type { StoreApi, UseBoundStore } from "zustand";
import { hasToken, subscribe } from "../api/service/token";
import type { Procedure } from "./types";

type WithSelectors<S> = S extends { getState: () => infer T }
  ? S & { use: { [K in keyof T]: () => T[K] } }
  : never;

export const createSelectors = <S extends UseBoundStore<StoreApi<object>>>(
  store: S,
): WithSelectors<S> => {
  const withSelectors = store as WithSelectors<S>;
  withSelectors.use = {} as WithSelectors<S>["use"];

  for (const key of Object.keys(store.getState())) {
    (withSelectors.use as Record<string, unknown>)[key] = () =>
      store((state) => (state as Record<string, unknown>)[key]);
  }

  return withSelectors;
};

/** Вызывает handler в момент, когда токен исчез из хранилища. */
export const onTokenLost = (handler: Procedure): (() => void) => {
  let had = hasToken();

  return subscribe(() => {
    const has = hasToken();
    if (had && !has) handler();
    had = has;
  });
};

export const resetOnLogout = (store: {
  getState: () => { clearAllData?: Procedure };
}): (() => void) => onTokenLost(() => store.getState().clearAllData?.());
