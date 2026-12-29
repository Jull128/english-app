import {
  CLOUD_ENABLED,
  STORAGE_KEYS,
  YANDEX_AUTHORIZE_URL,
} from "../../constants";
import type { CloudUser } from "../../types/cloud";
import { ApiError } from "../client";
import { getYandexProfile } from "../requests";
import { yandexProfileDTOSchema } from "../schema";
import { clearToken, hasToken, setProfile, setToken } from "../session";

export const isAuthAvailable = (): boolean => CLOUD_ENABLED;

const createOAuthState = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

export const buildAuthorizeUrl = (): string => {
  const state = createOAuthState();
  sessionStorage.setItem(STORAGE_KEYS.oauthState, state);

  const url = new URL(YANDEX_AUTHORIZE_URL);
  url.search = new URLSearchParams({
    response_type: "token",
    client_id: import.meta.env.VITE_YANDEX_CLIENT_ID ?? "",
    redirect_uri: window.location.origin + window.location.pathname,
    state,
    force_confirm: "yes",
  }).toString();

  return url.toString();
};

/** Вызывать один раз до рендера, в main.tsx. */
export const consumeAuthRedirect = (): void => {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const accessToken = params.get("access_token");
  const error = params.get("error");
  if (!accessToken && !error) return;

  window.history.replaceState(
    null,
    "",
    window.location.pathname + window.location.search,
  );

  const expectedState = sessionStorage.getItem(STORAGE_KEYS.oauthState);
  sessionStorage.removeItem(STORAGE_KEYS.oauthState);

  if (error || !accessToken) return;
  if (!expectedState || params.get("state") !== expectedState) return;

  const expiresIn = Number(params.get("expires_in"));
  setToken(accessToken, expiresIn > 0 ? expiresIn * 1000 : undefined);
};

export const loadUser = async (): Promise<CloudUser | null> => {
  if (!hasToken()) return null;

  const result = yandexProfileDTOSchema.safeParse(await getYandexProfile());
  if (!result.success) throw new ApiError("Профиль: некорректный ответ", 0);

  const dto = result.data;
  const uid = dto.id !== undefined ? String(dto.id) : (dto.login ?? "");
  if (!uid) throw new ApiError("Профиль: нет id и login", 0);

  const user: CloudUser = {
    uid,
    email: dto.default_email ?? dto.emails?.[0] ?? "",
    name: dto.display_name ?? dto.real_name ?? dto.login ?? "",
  };

  setProfile(user);
  return user;
};

export const clearSession = (): void => {
  clearToken();
  setProfile(null);
};
