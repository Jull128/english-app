import { CLOUD_ENABLED } from "../../constants";
import type { CloudData } from "./types";

export const INITIAL_STATE: CloudData = {
  user: null,
  cloudState: CLOUD_ENABLED ? "signedOut" : "disabled",
};
