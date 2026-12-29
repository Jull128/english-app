import { STORAGE_KEYS } from "../../constants";
import { readJson, removeItem, writeJson } from "../../lib/storage";
import type { CloudUser } from "../../types/cloud";

export type Token = { value: string; expiresAt: number };

const DEFAULT_TTL_MS = 365 * 24 * 60 * 60 * 1000;

let token: Token | null = readToken();
let profile: CloudUser | null = readProfile();

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((cb) => cb());

function readToken(): Token | null {
  const t = readJson(STORAGE_KEYS.token) as Partial<Token> | null;

  if (typeof t?.value !== "string" || typeof t.expiresAt !== "number")
    return null;
  if (t.expiresAt <= Date.now()) return null;

  return { value: t.value, expiresAt: t.expiresAt };
}

function readProfile(): CloudUser | null {
  const p = readJson(STORAGE_KEYS.profile) as Partial<CloudUser> | null;
  if (!p?.uid) return null;

  return { uid: String(p.uid), email: p.email ?? "", name: p.name ?? "" };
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
  writeJson(STORAGE_KEYS.token, token);
  emit();
}

export function clearToken(): void {
  token = null;
  removeItem(STORAGE_KEYS.token);
  emit();
}

export const hasToken = (): boolean => Boolean(getToken());

export const getProfile = (): CloudUser | null => profile;

export function setProfile(u: CloudUser | null): void {
  profile = u;
  if (u) writeJson(STORAGE_KEYS.profile, u);
  else removeItem(STORAGE_KEYS.profile);
  emit();
}

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
