import {
  CLOUD_ENABLED,
  YANDEX_AUTHORIZE_URL,
  YANDEX_PROFILE_URL,
  STORAGE_KEYS,
} from "../../constants";
import { convertToCamelCase } from "../../lib/convertKeys";
import type { CloudUser } from "../../types/cloud";
import { yandexProfileDTOSchema, type YandexSvcScheme } from "../schema";
import { clearToken, getToken, setProfile, setToken } from "./token";
import { fileApi } from "./http";
import { ApiError } from "./errors";

const DEFAULT_TTL_MS = 365 * 24 * 60 * 60 * 1000;

export class AuthSvc {
  static isAvailable(): boolean {
    return CLOUD_ENABLED;
  }

  /* ---------- возврат после oauth.yandex.ru ----------
     Вызывать один раз до рендера (в main.tsx). Забирает access_token из
     хеша, сверяет state, чистит адресную строку. */
  static consumeRedirect(): void {
    const hash = window.location.hash;
    if (!hash.includes("access_token=") && !hash.includes("error=")) return;

    const params = new URLSearchParams(hash.slice(1));
    const access = params.get("access_token");
    const error = params.get("error");
    const state = params.get("state");
    const expiresIn = Number(params.get("expires_in") ?? "31536000");

    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );

    const expected = sessionStorage.getItem(STORAGE_KEYS.oauthState);
    sessionStorage.removeItem(STORAGE_KEYS.oauthState);

    if (error || !access) return;
    if (expected && state !== expected) return; // не наш ответ

    setToken(
      access,
      (Number.isFinite(expiresIn) ? expiresIn : 31536000) * 1000 ||
        DEFAULT_TTL_MS,
    );
  }

  static buildAuthorizeUrl(): string {
    const state = Math.random().toString(36).slice(2);
    sessionStorage.setItem(STORAGE_KEYS.oauthState, state);

    const url = new URL(YANDEX_AUTHORIZE_URL);
    url.searchParams.set("response_type", "token");
    url.searchParams.set(
      "client_id",
      import.meta.env.VITE_YANDEX_CLIENT_ID ?? "",
    );
    url.searchParams.set(
      "redirect_uri",
      window.location.origin + window.location.pathname,
    );
    url.searchParams.set("state", state);
    url.searchParams.set("force_confirm", "yes");

    return url.toString();
  }

  static async getProfile(): Promise<YandexSvcScheme.Profile.Result> {
    const res = await fileApi.get<YandexSvcScheme.Profile.Response>(
      YANDEX_PROFILE_URL,
      {
        headers: {
          Accept: "application/json",
          Authorization: "OAuth " + getToken(),
        },
      },
    );

    return convertToCamelCase(res.data);
  }

  static async loadUser(): Promise<CloudUser | null> {
    if (!getToken()) return null;

    /* сырой DTO, без camelCase: поля нужны как есть */
    const res = await fileApi.get<YandexSvcScheme.Profile.Response>(
      YANDEX_PROFILE_URL,
      {
        headers: {
          Accept: "application/json",
          Authorization: "OAuth " + getToken(),
        },
      },
    );

    const p = yandexProfileDTOSchema.safeParse(res.data);
    if (!p.success) throw new ApiError("Профиль: некорректный ответ", 0);

    const d = p.data;
    const uid = d.id !== undefined ? String(d.id) : (d.login ?? "");
    if (!uid) throw new ApiError("Профиль: нет id и login", 0);

    const user: CloudUser = {
      uid,
      email: d.default_email ?? d.emails?.[0] ?? "",
      name: d.display_name ?? d.real_name ?? d.login ?? "",
    };

    setProfile(user);
    return user;
  }

  static signOut(): void {
    clearToken();
    setProfile(null);
  }
}
