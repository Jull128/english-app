import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { YANDEX_QUERY_KEY } from "../../constants";
import { useCloudStore } from "../../store";
import { getProfile, hasToken, AuthSvc } from "../service";

export const useYandexProfileQuery = () => {
  const setUser = useCloudStore((s) => s.setUser);
  const setCloudState = useCloudStore((s) => s.setCloudState);

  const queryResult = useQuery({
    queryKey: [YANDEX_QUERY_KEY.profile],
    enabled: hasToken(),
    queryFn: async () => {
      const user = await AuthSvc.loadUser();
      setUser(user);
      return user;
    },
    /* 401 уже обработан в интерсепторе — повторять нет смысла */
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  });

  /* сеть/429/5xx: токен жив, пользователь тот же → берём кэш профиля,
     чтобы не показывать «Войти через Яндекс» */
  useEffect(() => {
    if (!queryResult.isError) return;

    const cached = getProfile();
    if (cached) {
      setUser(cached);
      setCloudState("ready");
    }
  }, [queryResult.isError, setUser, setCloudState]);

  return queryResult;
};
