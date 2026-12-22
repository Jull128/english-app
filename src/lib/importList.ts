export const SPACES_DELIM = "<SPACES>";
export const DASH_DELIM = "<DASH>";

export type DelimiterOption = { value: string; label: string };
export type ParsedPair = { en: string; ru: string };

export type ParseResult = {
  pairs: ParsedPair[];
  skipped: number;
  delimiter: string | null;
  label: string;
};

export const DELIMITERS: DelimiterOption[] = [
  { value: "auto", label: "Разделитель: авто" },
  { value: "\t", label: "Табуляция" },
  { value: ";", label: "Точка с запятой  ;" },
  { value: "=", label: "Знак равенства  =" },
  { value: ":", label: "Двоеточие  :" },
  { value: "|", label: "Вертикальная черта  |" },
  { value: "—", label: "Тире  —" },
  { value: DASH_DELIM, label: "Любое тире  — – -" },
  { value: "–", label: "Короткое тире  –" },
  { value: "-", label: "Дефис  -" },
  { value: ",", label: "Запятая  ," },
  { value: SPACES_DELIM, label: "Два пробела и больше" },
];

export const DELIM_LABEL: Record<string, string> = {
  "\t": "табуляция",
  ";": "точка с запятой (;)",
  "=": "знак равенства (=)",
  ":": "двоеточие (:)",
  "|": "вертикальная черта (|)",
  "—": "тире (—)",
  "–": "короткое тире (–)",
  "-": "дефис (-)",
  ",": "запятая (,)",
  [DASH_DELIM]: "любое тире",
  [SPACES_DELIM]: "два пробела и больше",
};

const DASH_SPACED = /\s[\u2012\u2013\u2014\u2015\u2212-]\s/;
const DASH_TIGHT = /[\u2012\u2013\u2014\u2015\u2212]/;

/* запятая — последней: она часто встречается внутри переводов */
const AUTO_ORDER = ["\t", DASH_DELIM, ";", "=", "|", ":", SPACES_DELIM, ","];

const NUMBERING = /^\s*\d{1,3}[.)]\s+/;

export function stripNumbering(line: string): string {
  return line.replace(NUMBERING, "");
}

function isDashDelim(d: string): boolean {
  return d === DASH_DELIM || d === "—" || d === "–" || d === "-";
}

function splitByDash(line: string): [string, string] | null {
  let m = DASH_SPACED.exec(line);
  if (m) return [line.slice(0, m.index), line.slice(m.index + m[0].length)];

  m = DASH_TIGHT.exec(line);
  if (m) return [line.slice(0, m.index), line.slice(m.index + m[0].length)];

  return null;
}

export function splitPair(
  line: string,
  delim: string,
): [string, string] | null {
  if (delim === SPACES_DELIM) {
    const m = /\s{2,}/.exec(line);
    if (!m) return null;
    return [line.slice(0, m.index), line.slice(m.index + m[0].length)];
  }

  if (isDashDelim(delim)) return splitByDash(line);

  const idx = line.indexOf(delim);
  if (idx === -1) return null;
  return [line.slice(0, idx), line.slice(idx + delim.length)];
}

export function detectDelimiter(lines: string[]): string | null {
  let best: string | null = null;
  let bestCount = 0;

  AUTO_ORDER.forEach((d) => {
    let count = 0;
    lines.forEach((line) => {
      const parts = splitPair(line, d);
      if (parts && parts[0].trim() && parts[1].trim()) count++;
    });
    if (count > bestCount) {
      bestCount = count;
      best = d;
    }
  });

  return best;
}

export function parseListText(text: string, delimValue = "auto"): ParseResult {
  const lines = String(text)
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.replace(/^\uFEFF/, ""))
    .map(stripNumbering)
    .map((l) => l.trim())
    .filter(Boolean);

  const delim = delimValue === "auto" ? detectDelimiter(lines) : delimValue;

  const pairs: ParsedPair[] = [];
  let skipped = 0;

  lines.forEach((line) => {
    if (!delim) {
      skipped++;
      return;
    }

    const parts = splitPair(line, delim);
    if (!parts) {
      skipped++;
      return;
    }

    const en = parts[0].trim();
    const ru = parts[1].trim();
    if (!en || !ru) {
      skipped++;
      return;
    }

    pairs.push({ en, ru });
  });

  return {
    pairs,
    skipped,
    delimiter: delim,
    label: delim ? (DELIM_LABEL[delim] ?? delim) : "—",
  };
}
