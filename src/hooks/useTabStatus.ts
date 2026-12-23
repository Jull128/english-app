import { useCallback, useState } from "react";
import type { TabStatus } from "../types";

export type PushStatus = (status: TabStatus) => void;

export const useTabStatus = () => {
  const [status, setStatus] = useState<TabStatus>(null);

  const push = useCallback<PushStatus>((next) => setStatus(next), []);
  const clear = useCallback(() => setStatus(null), []);

  return { status, push, clear };
};
