import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCloudStore } from "~/store";
import { saveCloudWords } from "../service";
import { takeDictionarySnapshot } from "./snapshot";
import { DISK_QUERY_KEY } from "~/constants";

export const useSaveCloudMutation = () => {
  const queryClient = useQueryClient();
  const setCloudState = useCloudStore.use.setCloudState();

  return useMutation({
    mutationFn: () => saveCloudWords(takeDictionarySnapshot()),
    onMutate: () => setCloudState("syncing"),
    onSuccess: () => {
      setCloudState("ready");
      return queryClient.invalidateQueries({
        queryKey: [DISK_QUERY_KEY.words],
      });
    },
    onError: () => setCloudState("error"),
  });
};
