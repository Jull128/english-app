import { YANDEX_PROFILE_URL } from "../../constants";
import { api } from "../client";
import type { YandexSvcScheme } from "../schema";

/* Абсолютный URL заменяет baseURL клиента */
export const getYandexProfile =
  async (): Promise<YandexSvcScheme.Profile.Response> => {
    const response =
      await api.get<YandexSvcScheme.Profile.Response>(YANDEX_PROFILE_URL);

    return response.data;
  };
