import { useQuery } from "@tanstack/react-query";
import { DISK_QUERY_KEY, MANUAL_QUERY_OPTIONS } from "../../constants";
import { useCloudStore, useVerbsStore, useWordsStore } from "~/store";
import { hasToken } from "../session";
import { loadCloudWords } from "../service";
import { useEffect } from "react";

export const useCloudWordsQuery = () => {
  const user = useCloudStore.use.user();
  const setCloudState = useCloudStore.use.setCloudState();
  const mergeFromCloud = useWordsStore.use.mergeFromCloud();
  const mergeVerbsFromCloud = useVerbsStore.use.mergeFromCloud();

  const queryResult = useQuery({
    ...MANUAL_QUERY_OPTIONS,
    queryKey: [DISK_QUERY_KEY.words, user?.uid],
    /* Ждём профиль, чтобы слова попали в скоуп пользователя */
    enabled: Boolean(user) && hasToken(),
    queryFn: async () => {
      const file = await loadCloudWords();

      if (file) {
        mergeFromCloud(file.words ?? [], file.folders ?? []);
        mergeVerbsFromCloud(file.verbs ?? []);
      }

      return file;
    },
  });

  const { isLoading, isSuccess, isError } = queryResult;

  useEffect(() => {
    if (isLoading) {
      setCloudState("syncing");
    } else if (isSuccess) {
      setCloudState("ready");
    } else if (isError) {
      setCloudState("error");
    }
  }, [isLoading, isSuccess, isError, setCloudState]);

  return queryResult;
};
