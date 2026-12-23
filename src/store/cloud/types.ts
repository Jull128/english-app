import type { Procedure } from "../../shared";
import type { CloudState, CloudUser } from "../../types";

export interface CloudData {
  user: CloudUser | null;
  cloudState: CloudState;
}

export type SetUser = (user: CloudUser | null) => void;
export type SetCloudState = (cloudState: CloudState) => void;

export interface CloudActions {
  setUser: SetUser;
  setCloudState: SetCloudState;
  clearAllData: Procedure;
}

export interface CloudStore extends CloudData, CloudActions {}
