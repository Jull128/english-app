import { create } from "zustand";
import type { StateCreator } from "zustand";
import { devtools } from "zustand/middleware";
import { createSelectors } from "../../shared";
import { action } from "./actions";
import { PAGE_INITIAL_STATE } from "./state";
import type { PageStore } from "./types";

const middlewares = (stateCreator: StateCreator<PageStore>) =>
  devtools(stateCreator, { name: "pageStore" });

const storeCreator = middlewares((set) => ({
  ...PAGE_INITIAL_STATE,
  ...action(set),
}));

const useStore = create(storeCreator);

export const usePageStore = createSelectors(useStore);
