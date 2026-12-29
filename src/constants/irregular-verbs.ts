/** Свой ключ: у глаголов отдельное хранилище, слова не затрагиваются. */
export const VERBS_STORAGE_KEY = "english-trainer.irregular-verbs.v1";

/** Значение «определить автоматически» для обоих разделителей. */
export const VERB_DELIM_AUTO = "auto";

/** Между тремя иностранными формами. */
export const VERB_FORM_DELIMITERS = [
  "—",
  "–",
  "-",
  ",",
  "/",
  ";",
  "|",
] as const;

/** Между формами и переводом. */
export const VERB_RU_DELIMITERS = ["—", "–", "-", "=", "\t"] as const;
