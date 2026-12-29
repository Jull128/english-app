import { useCallback } from "react";
import {
  useDeleteCloudMutation,
  useSaveCloudMutation,
  useSignOut,
} from "../api/query";
import { buildAuthorizeUrl } from "../api/service";
import { useCloudStore } from "../store/cloud";

export const useCloudAccount = () => {
  const user = useCloudStore.use.user();
  const cloudState = useCloudStore.use.cloudState();

  const signOut = useSignOut();
  const { mutate: save, isPending: isSaving } = useSaveCloudMutation();
  const { mutate: remove, isPending: isDeleting } = useDeleteCloudMutation();

  const signedIn =
    Boolean(user) && (cloudState === "ready" || cloudState === "syncing");
  const failed = cloudState === "error" && Boolean(user);
  const canSignIn =
    cloudState === "signedOut" || (cloudState === "error" && !user);

  const who = user?.email || user?.name || "";

  const signIn = useCallback(() => {
    window.location.assign(buildAuthorizeUrl());
  }, []);

  const syncNow = useCallback(() => save(), [save]);

  const deleteAccount = useCallback(() => {
    const ok = confirm(
      "Удалить словарь с Яндекс.Диска и выйти (" +
        (who || "аккаунта") +
        ")?\nЛокальная копия в этом браузере тоже будет удалена.",
    );
    if (ok) remove();
  }, [remove, who]);

  return {
    user,
    cloudState,
    signedIn,
    failed,
    canSignIn,
    busy: isSaving || isDeleting,
    title: who || undefined,
    who,
    signIn,
    signOut,
    syncNow,
    deleteAccount,
  };
};
