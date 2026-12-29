import type { IrregularVerb, VerbDraft } from "../types";

/** Схлопывает пробелы и обрезает края: в RTF и при ручном вводе их бывает много. */
export const tidy = (s: string): string => s.replace(/\s+/g, " ").trim();

export const newVerbId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;

/** Нормализует черновик перед сохранением. */
export const toVerbDraft = (raw: VerbDraft): VerbDraft => ({
  base: tidy(raw.base),
  past: tidy(raw.past),
  participle: tidy(raw.participle),
  ru: tidy(raw.ru),
});

/** Все четыре поля заполнены. */
export const isVerbFilled = (d: VerbDraft): boolean =>
  Boolean(d.base && d.past && d.participle && d.ru);

/** Ключ дубликата: регистр и лишние пробелы не различают запись. */
export const verbKey = (d: VerbDraft): string =>
  [d.base, d.past, d.participle, d.ru]
    .map((s) => s.toLocaleLowerCase())
    .join("\u0001");

/** Запись из localStorage / из облака → IrregularVerb. null — мусор. */
export const parseSavedVerb = (item: unknown): IrregularVerb | null => {
  if (!item || typeof item !== "object") return null;

  const o = item as Record<string, unknown>;
  const base = typeof o.base === "string" ? tidy(o.base) : "";
  const past = typeof o.past === "string" ? tidy(o.past) : "";
  const participle = typeof o.participle === "string" ? tidy(o.participle) : "";
  const ru = typeof o.ru === "string" ? tidy(o.ru) : "";

  if (!base || !past || !participle || !ru) return null;

  const id = typeof o.id === "string" && o.id ? o.id : newVerbId();
  return { id, base, past, participle, ru };
};

/** Что бы ни лежало в localStorage, наружу отдаём только валидные записи. */
export const sanitizeVerbs = (raw: unknown): IrregularVerb[] => {
  if (!Array.isArray(raw)) return [];

  const verbs: IrregularVerb[] = [];
  const seen = new Set<string>();

  for (const item of raw) {
    const verb = parseSavedVerb(item);
    if (!verb) continue;

    const key = verbKey(verb);
    if (seen.has(key)) continue;

    seen.add(key);
    verbs.push(verb);
  }

  return verbs;
};
