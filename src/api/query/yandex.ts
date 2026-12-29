import { useCallback, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  YANDEX_QUERY_KEY,
  DISK_QUERY_KEY,
  MANUAL_QUERY_OPTIONS,
} from "../../constants";
import { useCloudStore, useWordsStore } from "../../store";
import {
  loadUser,
  loadCloudWords,
  clearSession,
  saveCloudWords,
  deleteCloudWords,
} from "../service";
import { getProfile, hasToken } from "../session";

export const useYandexProfileQuery = () => {
  const setUser = useCloudStore.use.setUser();

  const queryResult = useQuery({
    ...MANUAL_QUERY_OPTIONS,
    queryKey: [YANDEX_QUERY_KEY.profile],
    enabled: hasToken(),
    queryFn: async () => {
      const user = await loadUser();
      setUser(user);
      return user;
    },
    staleTime: Infinity,
  });

  /* Сеть, 429, 5xx: токен жив, берём сохранённый профиль.
     После 401 токена уже нет, профиль не восстанавливаем. */
  useEffect(() => {
    if (!queryResult.isError || !hasToken()) return;

    const cached = getProfile();
    if (cached) setUser(cached);
  }, [queryResult.isError, setUser]);

  return queryResult;
};

export const useCloudWordsQuery = () => {
  const user = useCloudStore.use.user();
  const setCloudState = useCloudStore.use.setCloudState();
  const mergeFromCloud = useWordsStore.use.mergeFromCloud();

  const queryResult = useQuery({
    ...MANUAL_QUERY_OPTIONS,
    queryKey: [DISK_QUERY_KEY.words, user?.uid],
    /* Ждём профиль, чтобы слова попали в скоуп пользователя */
    enabled: Boolean(user) && hasToken(),
    queryFn: async () => {
      const file = await loadCloudWords();
      if (file) mergeFromCloud(file.words ?? [], file.folders ?? []);
      return file;
    },
  });

  const { isLoading, isSuccess, isError } = queryResult;

  useEffect(() => {
    if (isLoading) setCloudState("syncing");
    else if (isSuccess) setCloudState("ready");
    else if (isError) setCloudState("error");
  }, [isLoading, isSuccess, isError, setCloudState]);

  return queryResult;
};

export const useSignOut = () => {
  const queryClient = useQueryClient();
  const setUser = useCloudStore.use.setUser();
  const setCloudState = useCloudStore.use.setCloudState();

  return useCallback(() => {
    clearSession();
    setUser(null);
    setCloudState("signedOut");
    queryClient.removeQueries({ queryKey: [DISK_QUERY_KEY.words] });
  }, [queryClient, setCloudState, setUser]);
};

const takeSnapshot = () => {
  const { data, scope } = useWordsStore.getState();
  const { words, folders } = data[scope] ?? { words: [], folders: [] };

  return { words, folders, updatedAt: Date.now() };
};

export const useSaveCloudMutation = () => {
  const queryClient = useQueryClient();
  const setCloudState = useCloudStore.use.setCloudState();

  return useMutation({
    mutationFn: () => saveCloudWords(takeSnapshot()),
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

export const useDeleteCloudMutation = () => {
  const reset = useWordsStore.use.reset();
  const signOut = useSignOut();

  return useMutation({
    mutationFn: () => deleteCloudWords(),
    onSuccess: () => {
      /* Сначала чистим текущий скоуп: выход переключит его на guest */
      reset();
      signOut();
    },
  });
};
