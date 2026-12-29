import { useCallback, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  YANDEX_QUERY_KEY,
  DISK_QUERY_KEY,
  MANUAL_QUERY_OPTIONS,
} from "../../constants";
import { useCloudStore } from "../../store";
import { loadUser, clearSession } from "../service";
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
