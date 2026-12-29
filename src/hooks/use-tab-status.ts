import { usePageStore } from "../store";

export const useTabStatus = () => {
  const status = usePageStore.use.status();
  const push = usePageStore.use.pushStatus();
  const clear = usePageStore.use.clearStatus();

  return { status, push, clear };
};
