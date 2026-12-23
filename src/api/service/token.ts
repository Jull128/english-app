import { STORAGE_KEYS } from "../../constants";
import type { CloudUser } from "../../types/cloud";

export type Token = { value: string; expiresAt: number };

const DEFAULT_TTL_MS = 365 * 24 * 60 * 60 * 1000;

let token: Token | null = readToken();
let profile: CloudUser | null = readProfile();

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((cb) => cb());

function readToken(): Token | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.token);
    if (!raw) return null;

    const t = JSON.parse(raw) as Partial<Token>;
    if (typeof t.value !== "string" || typeof t.expiresAt !== "number")
      return null;
    if (t.expiresAt <= Date.now()) return null;

    return { value: t.value, expiresAt: t.expiresAt };
  } catch {
    return null;
  }
}

function readProfile(): CloudUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profile);
    if (!raw) return null;

    const p = JSON.parse(raw) as Partial<CloudUser>;
    if (!p.uid) return null;

    return { uid: String(p.uid), email: p.email ?? "", name: p.name ?? "" };
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  if (!token) return null;
  if (token.expiresAt <= Date.now()) {
    clearToken();
    return null;
  }
  return token.value;
}

export function setToken(value: string, ttlMs = DEFAULT_TTL_MS): void {
  token = { value, expiresAt: Date.now() + ttlMs };
  try {
    localStorage.setItem(STORAGE_KEYS.token, JSON.stringify(token));
  } catch {
    /* приватный режим */
  }
  emit();
}

export function clearToken(): void {
  token = null;
  try {
    localStorage.removeItem(STORAGE_KEYS.token);
  } catch {
    /* ignore */
  }
  emit();
}

export const hasToken = (): boolean => Boolean(getToken());

export const getProfile = (): CloudUser | null => profile;

export function setProfile(u: CloudUser | null): void {
  profile = u;
  try {
    if (u) localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(u));
    else localStorage.removeItem(STORAGE_KEYS.profile);
  } catch {
    /* ignore */
  }
  emit();
}

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Готовый заголовок авторизации или undefined, если токена нет. */
export function authHeader(): Record<string, string> | undefined {
  const value = getToken();
  return value ? { Authorization: "OAuth " + value } : undefined;
}
