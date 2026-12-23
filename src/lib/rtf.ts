export type DecodedFile = { text: string; format: string };

/* ---------- таблица fcharset → кодировка ---------- */

const CHARSET_TO_CP: Record<number, string> = {
  0: "windows-1252",
  161: "windows-1253",
  162: "windows-1254",
  177: "windows-1255",
  178: "windows-1256",
  186: "windows-1257",
  204: "windows-1251",
  222: "windows-1250",
};

/* Управляющие слова — символы. Без \emdash тире исчезает, строка
   склеивается и авто-режим цепляет запятую внутри перевода. */
const RTF_SYMBOLS: Record<string, string> = {
  emdash: "\u2014",
  endash: "\u2013",
  bullet: "\u2022",
  lquote: "\u2018",
  rquote: "\u2019",
  ldblquote: "\u201C",
  rdblquote: "\u201D",
};

/* Группы-назначения: их содержимое не текст документа */
const SKIP_DESTINATIONS = new Set([
  "fonttbl",
  "colortbl",
  "stylesheet",
  "info",
  "generator",
  "pict",
  "object",
  "fldinst",
  "listtable",
  "listoverridetable",
  "rsidtbl",
  "themedata",
  "colorschememapping",
  "latentstyles",
  "datastore",
  "xmlnstbl",
  "mmathPr",
  "filetbl",
]);

/* ---------- байты ↔ символы ---------- */

function latin1(bytes: Uint8Array): string {
  let out = "";
  const CHUNK = 0x8000;

  for (let i = 0; i < bytes.length; i += CHUNK) {
    out += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }

  return out;
}

const cpTables = new Map<string, string[]>();

function cpTable(cp: string): string[] {
  const cached = cpTables.get(cp);
  if (cached) return cached;

  const table: string[] = new Array<string>(256).fill("");

  try {
    const dec = new TextDecoder(cp);
    for (let b = 0; b < 256; b += 1) {
      table[b] = dec.decode(new Uint8Array([b]));
    }
  } catch {
    /* TextDecoder без legacy-кодировки: хватит диапазона А..я и Ё/ё */
    for (let b = 0; b < 256; b += 1) {
      if (b >= 0xc0) table[b] = String.fromCharCode(0x0410 + (b - 0xc0));
      else if (b === 0xa8) table[b] = "Ё";
      else if (b === 0xb8) table[b] = "ё";
      else table[b] = String.fromCharCode(b);
    }
  }

  cpTables.set(cp, table);
  return table;
}

/* ---------- RTF → текст ---------- */

export function rtfToText(bytes: Uint8Array): string {
  const src = latin1(bytes);

  const cpg = /\\ansicpg(\d+)/.exec(src);
  const defaultCp =
    cpg && Number(cpg[1]) === 1251 ? "windows-1251" : "windows-1252";

  /* {\f2\fnil\fcharset204 Calibri;} → f2 = windows-1251 */
  const fonts = new Map<number, string>();
  const fontRe = /\{\\f(\d+)[^{}]*?\\fcharset(\d+)/g;

  for (let m = fontRe.exec(src); m; m = fontRe.exec(src)) {
    const cp = CHARSET_TO_CP[Number(m[2])];
    if (cp) fonts.set(Number(m[1]), cp);
  }

  const stack: Array<{ font: number; skip: boolean }> = [
    { font: 0, skip: false },
  ];
  const top = () => stack[stack.length - 1]!;

  const out: string[] = [];

  let ucSkip = 1;
  let skipBytes = 0;
  let i = 0;

  while (i < src.length) {
    const ch = src[i]!;

    if (ch === "{") {
      stack.push({ font: top().font, skip: top().skip });
      i += 1;
      continue;
    }

    if (ch === "}") {
      if (stack.length > 1) stack.pop();
      i += 1;
      continue;
    }

    if (ch !== "\\") {
      i += 1;

      if (skipBytes > 0) {
        skipBytes -= 1;
        continue;
      }
      if (top().skip || ch === "\r" || ch === "\n") continue;

      out.push(ch);
      continue;
    }

    /* ---------- управляющая последовательность ---------- */

    const next = src[i + 1];
    if (next === undefined) break;

    /* \\ \{ \} — литеральные символы */
    if (next === "\\" || next === "{" || next === "}") {
      i += 2;
      if (skipBytes > 0) {
        skipBytes -= 1;
        continue;
      }
      if (!top().skip) out.push(next);
      continue;
    }

    /* \'xx — байт в кодировке текущего шрифта */
    if (next === "'") {
      const byte = parseInt(src.slice(i + 2, i + 4), 16);
      i += 4;

      if (Number.isNaN(byte)) continue;
      if (skipBytes > 0) {
        skipBytes -= 1;
        continue;
      }
      if (top().skip) continue;

      const table = cpTable(fonts.get(top().font) ?? defaultCp);
      out.push(table[byte] ?? "");
      continue;
    }

    /* \* — группа, которую можно пропустить целиком */
    if (next === "*") {
      top().skip = true;
      i += 2;
      continue;
    }

    const word = /^\\([a-zA-Z]+)(-?\d+)? ?/.exec(src.slice(i));

    if (word) {
      const name = word[1]!;
      const param =
        word[2] !== undefined && word[2] !== "" ? Number(word[2]) : undefined;

      i += word[0].length;

      if (SKIP_DESTINATIONS.has(name)) {
        top().skip = true;
        continue;
      }
      if (name === "uc" && param !== undefined) {
        ucSkip = param;
        continue;
      }
      if (name === "f" && param !== undefined) {
        top().font = param;
        continue;
      }

      if (top().skip) continue;

      if (name === "par" || name === "line") {
        out.push("\n");
        continue;
      }
      if (name === "tab") {
        out.push("\t");
        continue;
      }

      const symbol = RTF_SYMBOLS[name];
      if (symbol) {
        out.push(symbol);
        continue;
      }

      /* \uN — Unicode напрямую; следом идёт символ-заглушка, его пропускаем */
      if (name === "u" && param !== undefined) {
        const code = param < 0 ? param + 65536 : param;
        out.push(String.fromCharCode(code));
        skipBytes = ucSkip;
        continue;
      }

      /* \fs \lang \pard \sa \sl — форматирование, игнорируем */
      continue;
    }

    /* \- \_ \~ и подобные однобуквенные */
    if (next === "_" || next === "~") {
      if (!top().skip) out.push("\u00A0");
    }

    i += 2;
  }

  return out
    .join("")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/* ---------- .txt: UTF-8 или Windows-1251 ---------- */

function decodeBytes(bytes: Uint8Array, cp: string): string {
  try {
    return new TextDecoder(cp).decode(bytes);
  } catch {
    return latin1(bytes);
  }
}

/** Чем больше кириллицы и меньше «кракозябр» — тем вероятнее верная кодировка. */
export function scoreDecoded(text: string): number {
  let score = 0;

  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;

    if (code >= 0x0400 && code <= 0x04ff)
      score += 3; // кириллица
    else if (code === 0xfffd)
      score -= 10; // U+FFFD
    else if (code >= 0x00c0 && code <= 0x00ff)
      score -= 3; // латиница-1: ïîäõîäèòü
    else if (code > 0x04ff && code < 0x2000) score -= 1; // прочий мусор
  }

  return score;
}

export function decodeText(bytes: Uint8Array): string {
  let body = bytes;

  if (body[0] === 0xef && body[1] === 0xbb && body[2] === 0xbf) {
    body = body.subarray(3);
  }
  if (body[0] === 0xff && body[1] === 0xfe) {
    return decodeBytes(body.subarray(2), "utf-16le");
  }

  let utf8: string | null = null;
  try {
    utf8 = new TextDecoder("utf-8", { fatal: true }).decode(body);
  } catch {
    utf8 = null;
  }

  const cp1251 = decodeBytes(body, "windows-1251");
  if (utf8 === null) return cp1251;

  return scoreDecoded(utf8) >= scoreDecoded(cp1251) ? utf8 : cp1251;
}

/* ---------- точка входа для WordsTab ---------- */

export function decodeFile(bytes: Uint8Array, name: string): DecodedFile {
  const head = latin1(bytes.subarray(0, 64)).trimStart();
  const isRtf = /\.rtf$/i.test(name) || head.startsWith("{\\rtf");

  return isRtf
    ? { text: rtfToText(bytes), format: "RTF" }
    : { text: decodeText(bytes), format: "текст (UTF-8 / Windows-1251)" };
}
