import type { StoreApi } from "zustand";

/** Тип `set`, который zustand передаёт в state creator — то, что принимает action(). */
export type SetStoreState<T> = StoreApi<T>["setState"];

/** Действие без аргументов и без результата. */
export type Procedure = () => void;
