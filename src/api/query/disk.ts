import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CLOUD_FILE_PATH, DISK_QUERY_KEY } from "../../constants";
import { AuthSvc, DiskSvc } from "../service";
import { useCloudStore, useWordsStore } from "../../store";

/* Снимок текущего скоупа: в action() приходит только set, поэтому
   состояние берём из getState() — минуя подписку и лишние рендеры. */
const takeSnapshot = () => {
  const { data, scope } = useWordsStore.getState();
  const current = data[scope] ?? { words: [], folders: [] };

  return {
    words: current.words,
    folders: current.folders,
    updatedAt: Date.now(),
  };
};

/* ---------- чтение словаря с Диска ---------- */

export const useCloudWordsQuery = () => {
  const setCloudState = useCloudStore.use.setCloudState();
  const mergeFromCloud = useWordsStore.use.mergeFromCloud();

  const queryResult = useQuery({
    queryKey: [DISK_QUERY_KEY.words],
    queryFn: async () => {
      const file = await DiskSvc.downloadFile();
      /* 404 на первом запуске даёт null — это не ошибка, просто пусто */
      if (file) mergeFromCloud(file.words ?? [], file.folders ?? []);
      return file;
    },
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });

  /* Состояние облака меняем в эффекте, а не в теле рендера */
  useEffect(() => {
    if (queryResult.isSuccess) setCloudState("ready");
    else if (queryResult.isError) setCloudState("error");
  }, [queryResult.isSuccess, queryResult.isError, setCloudState]);

  return queryResult;
};

/* ---------- выгрузка словаря на Диск ---------- */

export const useSaveCloudMutation = () => {
  const queryClient = useQueryClient();
  const setCloudState = useCloudStore.use.setCloudState();

  return useMutation({
    mutationFn: async () => DiskSvc.uploadFile(takeSnapshot()),
    onMutate: () => setCloudState("syncing"),
    onSuccess: () => {
      setCloudState("ready");
      return queryClient.invalidateQueries({
        queryKey: [DISK_QUERY_KEY.words],
      });
    },
    onError: () => {
      /* 423/429 уже отретраены в сервисе; остались 403/507 — работаем локально */
      setCloudState("error");
    },
    retry: false,
  });
};

/* ---------- удаление файла словаря ---------- */

export const useDeleteCloudMutation = () => {
  const queryClient = useQueryClient();
  const setCloudState = useCloudStore.use.setCloudState();
  const setUser = useCloudStore.use.setUser();
  const reset = useWordsStore.use.reset();

  return useMutation({
    mutationFn: async () => DiskSvc.deleteFile({ path: CLOUD_FILE_PATH }),
    onSuccess: () => {
      /* Порядок важен: сначала чистим слова своего скоупа, потом логически
         выходим. AuthSvc.signOut() гасит токен → onTokenLost в store/words
         снимает uid-скоуп и переключает на guest; гостевые слова целы. */
      reset();

      AuthSvc.signOut();
      setUser(null);
      setCloudState("signedOut");
      queryClient.removeQueries({ queryKey: [DISK_QUERY_KEY.words] });
    },
    retry: false,
  });
};
