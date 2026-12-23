import type { ScopeData, Word } from "../types";

/** Спецзначение фильтра «слова без папки» — не пересекается с реальными именами. */
export const NO_FOLDER = "__none__";

/** Схлопывает пробелы: из RTF/файла слово может прийти с двойными. */
export const clean = (value: string): string =>
  value.replace(/\s+/g, " ").trim();

export const newId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const makeWord = (en: string, ru: string, folder: string): Word => ({
  id: newId(),
  en: clean(en),
  ru: clean(ru),
  folder: clean(folder),
  ok: 0,
  fail: 0,
});

/** Ключ уникальности пары: en + ru + папка, регистр не важен.
    Разделитель \u0001 не встречается в тексте, поэтому склейка не даёт коллизий. */
export const pairKey = (en: string, ru: string, folder: string): string =>
  (en + "\u0001" + ru + "\u0001" + folder).toLocaleLowerCase();

export const emptyScopeData = (): ScopeData => ({ words: [], folders: [] });

/** Разбирает произвольный массив (localStorage, JSON-импорт, файл на Диске). */
export function parseWords(raw: unknown): Word[] {
  if (!Array.isArray(raw)) return [];

  const out: Word[] = [];
  const seen = new Set<string>();

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;

    const v = item as Record<string, unknown>;
    const en = typeof v.en === "string" ? clean(v.en) : "";
    const ru = typeof v.ru === "string" ? clean(v.ru) : "";
    if (!en || !ru) continue;

    const folder = typeof v.folder === "string" ? clean(v.folder) : "";
    const key = pairKey(en, ru, folder);
    if (seen.has(key)) continue;
    seen.add(key);

    out.push({
      id: typeof v.id === "string" && v.id ? v.id : newId(),
      en,
      ru,
      folder,
      ok:
        typeof v.ok === "number" && Number.isFinite(v.ok)
          ? Math.max(0, Math.trunc(v.ok))
          : 0,
      fail:
        typeof v.fail === "number" && Number.isFinite(v.fail)
          ? Math.max(0, Math.trunc(v.fail))
          : 0,
    });
  }

  return out;
}

export function parseFolders(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];

  const out: string[] = [];
  const seen = new Set<string>();

  for (const item of raw) {
    if (typeof item !== "string") continue;

    const name = clean(item);
    if (!name || seen.has(name)) continue;

    seen.add(name);
    out.push(name);
  }

  return out;
}

/** Имена для datalist и фильтра: объединение папок из списка и из слов. */
export function folderNames(folders: string[], words: Word[]): string[] {
  const names = new Set<string>();

  for (const f of folders) {
    const name = clean(f);
    if (name) names.add(name);
  }
  for (const w of words) if (w.folder) names.add(w.folder);

  return Array.from(names).sort((a, b) => a.localeCompare(b, "ru"));
}

/** Сколько слов в каждой папке. Слова без папки сюда не попадают. */
export function folderCounts(words: Word[]): Map<string, number> {
  const counts = new Map<string, number>();

  for (const w of words) {
    if (!w.folder) continue;
    counts.set(w.folder, (counts.get(w.folder) ?? 0) + 1);
  }

  return counts;
}

/** Фильтр по папке: пустая строка — все, NO_FOLDER — без папки. */
export function byFolder(words: Word[], filter: string): Word[] {
  if (!filter) return words;
  if (filter === NO_FOLDER) return words.filter((w) => !w.folder);
  return words.filter((w) => w.folder === filter);
}

/** Имя папки: слеши убираем, пробелы схлопываем — имя попадает
    в фильтр, в datalist и в подписи. */
export const cleanFolder = (value: string): string =>
  value
    .replace(/[\\/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** filter === "" → все, NO_FOLDER → без папки, иначе — по имени. */
export function filterWords(words: Word[], filter: string): Word[] {
  if (!filter) return words;
  if (filter === NO_FOLDER) return words.filter((w) => !w.folder);
  return words.filter((w) => w.folder === filter);
}

/** Нормализация для сравнения ответов: регистр и лишние пробелы не важны. */
export const norm = (s: string): string =>
  s.replace(/\s+/g, " ").trim().toLocaleLowerCase();

/** Область тренировки: "" — все, NO_FOLDER — без папки, иначе имя папки. */
export const inScope = (w: Word, scope: string): boolean => {
  if (!scope) return true;
  if (scope === NO_FOLDER) return !w.folder;
  return w.folder === scope;
};

/** Тасование Фишера — Йетса, исходный массив не мутируется. */
export function shuffle<T>(items: T[]): T[] {
  const out = [...items];

  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = out[i]!;
    const b = out[j]!;
    out[i] = b;
    out[j] = a;
  }

  return out;
}

/** Убирает дубликаты по нормализованному тексту, порядок сохраняется. */
export function uniqByText(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];

  for (const item of items) {
    const k = norm(item);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }

  return out;
}

const SPELL_STRIP = /['’`]/g;

/** Проверка написания: принимаются варианты через слэш (color/colour). */
export function spellMatches(typed: string, answer: string): boolean {
  const t = norm(typed).replace(SPELL_STRIP, "");
  if (!t) return false;

  const variants = answer
    .split("/")
    .map((v) => norm(v).replace(SPELL_STRIP, ""))
    .filter(Boolean);

  return variants.includes(t);
}
