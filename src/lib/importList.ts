export type DelimiterValue =
  | "auto"
  | "tab"
  | ";"
  | "="
  | ":"
  | "|"
  | "—"
  | "–"
  | "-"
  | ","
  | "spaces";

export type ParsedPair = { en: string; ru: string };

export type ParsedList = {
  pairs: ParsedPair[];
  skipped: number;
  delimiter: DelimiterValue;
  label: string;
};

export const DELIMITERS: Array<{ value: DelimiterValue; label: string }> = [
  { value: "auto", label: "Определить автоматически" },
  { value: "tab", label: "Табуляция" },
  { value: "—", label: "Тире —" },
  { value: "–", label: "Короткое тире –" },
  { value: ";", label: "Точка с запятой ;" },
  { value: "=", label: "Знак равенства =" },
  { value: ":", label: "Двоеточие :" },
  { value: "|", label: "Вертикальная черта |" },
  { value: "-", label: "Дефис -" },
  { value: ",", label: "Запятая ," },
  { value: "spaces", label: "Два и более пробела" },
];

/** Порядок важен: при равном счёте побеждает более надёжный разделитель. */
const AUTO_ORDER: DelimiterValue[] = [
  "tab",
  "—",
  "–",
  ";",
  "=",
  "|",
  ":",
  "-",
  ",",
  "spaces",
];

const LABELS = new Map(DELIMITERS.map((d) => [d.value, d.label]));

/* «1. », «2) », «— », «• » в начале строки — нумерация списка, не часть слова */
const NUMBERING = /^\s*(?:\d{1,4}[.)]|[-–—•*])\s+/;

const trimPair = (line: string): string => line.replace(/\s+/g, " ").trim();

function splitBy(line: string, delim: DelimiterValue): [string, string] | null {
  const sep =
    delim === "tab"
      ? "\t"
      : delim === "spaces"
        ? /\s{2,}/
        : delim === "-"
          ? /\s+[-–]\s+/
          : delim;

  const colons = line
    .split(sep as string | RegExp)
    .map(trimPair)
    .filter(Boolean);

  if (colons.length < 2) return null;

  const en = colons[0];
  const ru = colons.slice(1).join(" ");
  if (!en || !ru) return null;

  return [en, ru];
}

function prepareLines(text: string): string[] {
  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(NUMBERING, ""))
    .map(trimPair)
    .filter(Boolean);
}

function pickAuto(lines: string[]): DelimiterValue {
  let best: DelimiterValue = "auto";
  let bestScore = 0;

  for (const delim of AUTO_ORDER) {
    let score = 0;
    for (const line of lines) if (splitBy(line, delim)) score += 1;

    if (score > bestScore) {
      bestScore = score;
      best = delim;
    }
  }

  return best;
}

export function parseListText(
  text: string,
  delim: DelimiterValue = "auto",
): ParsedList {
  const lines = prepareLines(text);

  const resolved = delim === "auto" ? pickAuto(lines) : delim;
  const label = LABELS.get(resolved) ?? "не определён";

  if (resolved === "auto") {
    return { pairs: [], skipped: lines.length, delimiter: resolved, label };
  }

  const pairs: ParsedPair[] = [];
  let skipped = 0;

  for (const line of lines) {
    const parts = splitBy(line, resolved);

    if (!parts) {
      skipped += 1;
      continue;
    }

    pairs.push({ en: parts[0], ru: parts[1] });
  }

  return { pairs, skipped, delimiter: resolved, label };
}
