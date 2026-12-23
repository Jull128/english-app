import { useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useDeleteCloudMutation, useSaveCloudMutation } from "../api/query";
import { AuthSvc } from "../api/service";
import { DISK_QUERY_KEY } from "../constants/query";
import { useCloudStore } from "../store/cloud";

export const useCloudAccount = () => {
  const user = useCloudStore.use.user();
  const cloudState = useCloudStore.use.cloudState();
  const setUser = useCloudStore.use.setUser();
  const setCloudState = useCloudStore.use.setCloudState();

  const queryClient = useQueryClient();
  const saveMutation = useSaveCloudMutation();
  const deleteMutation = useDeleteCloudMutation();

  const signedIn =
    Boolean(user) && (cloudState === "ready" || cloudState === "syncing");
  const failed = cloudState === "error" && Boolean(user);

  /* «Войти» предлагаем, только когда пользователя действительно нет:
     при ошибке синхронизации с живым user показываем «Повторить» */
  const canSignIn =
    cloudState === "signedOut" || (cloudState === "error" && !user);

  const who = user?.email || user?.name || "";
  const title = who || undefined;

  /* --- вход: уводит на oauth.yandex.ru, токен вернётся в хеше --- */
  const signIn = useCallback(() => {
    window.location.assign(AuthSvc.buildAuthorizeUrl());
  }, []);

  /* --- выход: токен чист, профиль сброшен, кэш Диска выброшен ---
     onTokenLost в store/words снесёт uid-скоуп слов, гостевые останутся. */
  const signOut = useCallback(() => {
    AuthSvc.signOut();
    setUser(null);
    setCloudState("signedOut");
    queryClient.removeQueries({ queryKey: [DISK_QUERY_KEY.words] });
  }, [queryClient, setCloudState, setUser]);

  /* --- повтор ручной синхронизации (423/429 уже отретраены в сервисе) --- */
  const syncNow = useCallback(() => {
    saveMutation.mutate();
  }, [saveMutation]);

  /* --- удаление: файл на Диске + локальные данные --- */
  const deleteAccount = useCallback(() => {
    const name = who || "аккаунта";

    const ok = confirm(
      "Удалить словарь с Яндекс.Диска и выйти (" +
        name +
        ")?\nЛокальная копия в этом браузере тоже будет удалена.",
    );
    if (!ok) return;

    deleteMutation.mutate();
  }, [deleteMutation, who]);

  const busy = useMemo(
    () => saveMutation.isPending || deleteMutation.isPending,
    [deleteMutation.isPending, saveMutation.isPending],
  );

  return {
    user,
    cloudState,
    signedIn,
    failed,
    canSignIn,
    busy,
    title,
    who,
    signIn,
    signOut,
    syncNow,
    deleteAccount,
  };
};
