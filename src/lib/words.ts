export const WORDS_KEY = "english-trainer.words.v1";
export const FOLDERS_KEY = "english-trainer.folders.v1";
export const NO_FOLDER = "__none__";

export type Word = {
  id: string;
  en: string;
  ru: string;
  folder: string;
  ok: number;
  fail: number;
};

export type WordDraft = Pick<Word, "en" | "ru" | "folder">;

export const uid = (): string =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const norm = (s: string): string =>
  String(s).trim().toLowerCase().replace(/\s+/g, " ");

export const cleanFolder = (s: unknown): string =>
  String(s ?? "")
    .trim()
    .replace(/\s+/g, " ");

export function wordKey(w: WordDraft): string {
  return norm(w.en) + "|" + norm(w.ru) + "|" + cleanFolder(w.folder);
}

export function makeWord(
  en: string,
  ru: string,
  folder = "",
  ok = 0,
  fail = 0,
): Word {
  return {
    id: uid(),
    en: String(en).trim(),
    ru: String(ru).trim(),
    folder: cleanFolder(folder),
    ok: Number(ok) || 0,
    fail: Number(fail) || 0,
  };
}

export function normalizeWord(raw: unknown): Word | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.en !== "string" || typeof r.ru !== "string") return null;

  const en = r.en.trim();
  const ru = r.ru.trim();
  if (!en || !ru) return null;

  return {
    id: typeof r.id === "string" && r.id ? r.id : uid(),
    en,
    ru,
    folder: typeof r.folder === "string" ? cleanFolder(r.folder) : "",
    ok: Number(r.ok) || 0,
    fail: Number(r.fail) || 0,
  };
}

export function loadWords(): Word[] {
  try {
    const raw = localStorage.getItem(WORDS_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.map(normalizeWord).filter((w): w is Word => w !== null);
  } catch {
    return [];
  }
}

export function uniqFolders(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  list.map(cleanFolder).forEach((f) => {
    if (!f || seen.has(f)) return;
    seen.add(f);
    out.push(f);
  });
  return out;
}

export function loadFolders(): string[] {
  try {
    const raw = localStorage.getItem(FOLDERS_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return uniqFolders(data.filter((f): f is string => typeof f === "string"));
  } catch {
    return [];
  }
}

export function saveLocal(words: Word[], folders: string[]): void {
  try {
    localStorage.setItem(WORDS_KEY, JSON.stringify(words));
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
  } catch {
    /* квота переполнена — данные остаются в памяти */
  }
}

export function folderCounts(words: Word[]): Map<string, number> {
  const map = new Map<string, number>();
  words.forEach((w) => {
    if (w.folder) map.set(w.folder, (map.get(w.folder) || 0) + 1);
  });
  return map;
}

export function folderNames(folders: string[], words: Word[]): string[] {
  const set = new Set<string>(folders);
  words.forEach((w) => {
    if (w.folder) set.add(w.folder);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
}

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

export function uniqByText(list: string[]): string[] {
  const seen = new Set<string>();
  return list.filter((t) => {
    const k = norm(t);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function inScope(w: Word, scope: string): boolean {
  if (!scope) return true;
  if (scope === NO_FOLDER) return !w.folder;
  return w.folder === scope;
}

/* Объединение локального и облачного наборов.
   Ключ — en+ru+folder; статистика берётся по максимуму. */
export function mergeWords(local: Word[], remote: unknown[]): Word[] {
  const map = new Map<string, Word>();
  local.forEach((w) => map.set(wordKey(w), { ...w }));

  (remote || []).forEach((raw) => {
    const rw = normalizeWord(raw);
    if (!rw) return;

    const k = wordKey(rw);
    const cur = map.get(k);
    if (!cur) {
      map.set(k, rw);
      return;
    }
    cur.ok = Math.max(cur.ok || 0, rw.ok || 0);
    cur.fail = Math.max(cur.fail || 0, rw.fail || 0);
  });

  return Array.from(map.values());
}

/* Проверка написания: «color/colour» — оба варианта верны */
export function spellMatches(input: string, en: string): boolean {
  const variants = String(en).split("/").map(norm).filter(Boolean);
  return variants.includes(norm(input));
}
