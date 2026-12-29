import {
  VERB_DELIM_AUTO,
  VERB_FORM_DELIMITERS,
  VERB_RU_DELIMITERS,
} from "../constants";
import type { VerbDraft, VerbParseResult } from "../types";

const NUMBERING = /^\s*\d+[.)]\s*/;

const tidy = (s: string): string => s.replace(/\s+/g, " ").trim();

/** Делит строку по первому вхождению разделителя. */
const splitFirst = (line: string, delim: string): [string, string] | null => {
  const i = line.indexOf(delim);
  return i < 0 ? null : [line.slice(0, i), line.slice(i + delim.length)];
};

/** Строка → глагол. null — строка не подходит под выбранные разделители. */
const parseLine = (
  raw: string,
  formDelim: string,
  ruDelim: string,
): VerbDraft | null => {
  const line = raw.replace(NUMBERING, "").trim();
  if (!line) return null;

  const cut = splitFirst(line, ruDelim);
  if (!cut) return null;

  const ru = tidy(cut[1]);
  if (!ru) return null;

  const parts = cut[0].split(formDelim).map(tidy);
  if (parts.length !== 3 || parts.some((p) => !p)) return null;

  return { base: parts[0], past: parts[1], participle: parts[2], ru };
};

/** Авто: подбирает пару разделителей, дающую больше всего разобранных строк. */
const bestPair = (
  lines: string[],
  formDelim: string,
  ruDelim: string,
): { formDelim: string; ruDelim: string } => {
  const forms: readonly string[] =
    formDelim === VERB_DELIM_AUTO ? VERB_FORM_DELIMITERS : [formDelim];
  const rus: readonly string[] =
    ruDelim === VERB_DELIM_AUTO ? VERB_RU_DELIMITERS : [ruDelim];

  let bestForm = forms[0];
  let bestRu = rus[0];
  let bestScore = -1;

  for (const f of forms) {
    for (const r of rus) {
      let score = 0;
      for (const line of lines) if (parseLine(line, f, r)) score += 1;

      if (score > bestScore) {
        bestScore = score;
        bestForm = f;
        bestRu = r;
      }
    }
  }

  return { formDelim: bestForm, ruDelim: bestRu };
};

export const parseVerbLines = (
  text: string,
  formDelim: string,
  ruDelim: string,
): VerbParseResult => {
  const lines = text.split(/\r?\n/);
  const pair = bestPair(lines, formDelim, ruDelim);

  const rows: VerbDraft[] = [];
  let skipped = 0;

  for (const line of lines) {
    if (!line.trim()) continue;

    const row = parseLine(line, pair.formDelim, pair.ruDelim);
    if (row) rows.push(row);
    else skipped += 1;
  }

  return { rows, skipped, formDelim: pair.formDelim, ruDelim: pair.ruDelim };
};

/** Символ разделителя для статуса: табуляция в кавычках не читается. */
export const delimSymbol = (d: string): string => (d === "\t" ? "Tab" : d);
