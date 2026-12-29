/** Одна запись: три формы + перевод. */
export type IrregularVerb = {
  id: string;
  base: string; // V1
  past: string; // V2
  participle: string; // V3
  ru: string;
};

/** Значение четырёх полей — для формы добавления и правки. */
export type VerbDraft = {
  base: string;
  past: string;
  participle: string;
  ru: string;
};

/** Результат разбора файла. */
export type VerbParseResult = {
  rows: VerbDraft[];
  skipped: number;
  formDelim: string;
  ruDelim: string;
};

/** Статус на странице: как у слов — ok/bad + текст. */
export type VerbStatus = { kind: "ok" | "bad"; text: string } | null;
