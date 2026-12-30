export type DecodedFile = { text: string; format: string };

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

/* ---------- байты ↔ символы ---------- */

function latin1(bytes: Uint8Array): string {
  let out = "";
  const CHUNK = 0x8000;

  for (let i = 0; i < bytes.length; i += CHUNK) {
    out += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }

  return out;
}

/* ---------- RTF → текст ---------- */

/* ---------- вспомогательное ---------- */

const toLatin1 = (bytes: Uint8Array): string => {
  let out = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    out += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return out;
};

const cpFromHeader = (bytes: Uint8Array): 1251 | 1252 => {
  const head = toLatin1(bytes.subarray(0, 512));
  const m = head.match(/\\ansicpg(\d+)/);
  return m && m[1] === "1252" ? 1252 : 1251;
};

const decoders = new Map<number, TextDecoder>();
const decodeByte = (b: number, cp: 1251 | 1252): string => {
  let d = decoders.get(cp);
  if (!d) {
    d = new TextDecoder(cp === 1252 ? "windows-1252" : "windows-1251");
    decoders.set(cp, d);
  }
  return d.decode(Uint8Array.of(b));
};

/* Группы, текст которых нам не нужен */
const SKIP_DEST = new Set([
  "fonttbl",
  "colortbl",
  "expandedcolortbl",
  "stylesheet",
  "info",
  "generator",
  "pict",
  "object",
  "listtable",
  "listoverridetable",
  "rsidtbl",
  "revtbl",
  "themedata",
  "colorschememapping",
  "latentstyles",
  "datastore",
  "xmlnstbl",
  "filetbl",
  "pntext",
  "fldinst",
]);

/* ---------- разбор ---------- */

export function rtfToText(bytes: Uint8Array): string {
  const cp = cpFromHeader(bytes);
  const src = toLatin1(bytes);
  const out: string[] = [];

  const skip: boolean[] = [];
  const ucStack: number[] = [];
  let uc = 1;

  const skipping = (): boolean => skip.length > 0 && skip[skip.length - 1];

  /* Не даём \par + \ (пер. строки) наплодить пустых строк */
  const newline = (): void => {
    if (out.length > 0 && out[out.length - 1] === "\n") return;
    out.push("\n");
  };

  let i = 0;

  while (i < src.length) {
    const ch = src[i];

    if (ch === "{") {
      skip.push(skipping());
      ucStack.push(uc);
      i++;
      continue;
    }

    if (ch === "}") {
      skip.pop();
      uc = ucStack.pop() ?? 1;
      i++;
      continue;
    }

    if (ch !== "\\") {
      /* сырые CR/LF в RTF — форматирование файла, а не текст */
      if (ch !== "\r" && ch !== "\n" && !skipping()) out.push(ch);
      i++;
      continue;
    }

    /* ---------- обратный слэш ---------- */

    const nx = src[i + 1];

    /* КЛЮЧЕВОЕ: "\" + перевод строки == \par (так пишет TextEdit/Cocoa) */
    if (nx === "\r" || nx === "\n") {
      i++;
      while (src[i] === "\r" || src[i] === "\n") i++;
      if (!skipping()) newline();
      continue;
    }

    /* литеральные символы */
    if (nx === "\\" || nx === "{" || nx === "}") {
      if (!skipping()) out.push(nx);
      i += 2;
      continue;
    }

    if (nx === "~") {
      if (!skipping()) out.push("\u00A0");
      i += 2;
      continue;
    }

    if (nx === "_") {
      if (!skipping()) out.push("-");
      i += 2;
      continue;
    }

    if (nx === "-") {
      i += 2; /* мягкий перенос — не текст */
      continue;
    }

    /* \'hh — байт в кодировке документа (cp1251 → 0x97 = «—») */
    if (nx === "'") {
      const hex = src.slice(i + 2, i + 4);
      if (/^[0-9a-fA-F]{2}$/.test(hex)) {
        if (!skipping()) out.push(decodeByte(parseInt(hex, 16), cp));
        i += 4;
        continue;
      }
    }

    /* \* — группа игнорируется */
    if (nx === "*") {
      if (skip.length > 0) skip[skip.length - 1] = true;
      i += 2;
      continue;
    }

    /* управляющее слово */
    let j = i + 1;
    while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
    const word = src.slice(i + 1, j);

    let k = j;
    while (k < src.length && /[-+0-9]/.test(src[k])) k++;
    const param = k > j ? Number(src.slice(j, k)) : null;

    /* пробел после слова/числа — разделитель синтаксиса, не текст */
    let end = k;
    if (word && src[end] === " ") end++;

    i = end;

    if (SKIP_DEST.has(word)) {
      if (skip.length > 0) skip[skip.length - 1] = true;
      continue;
    }

    if (word === "uc") {
      uc = param ?? 1;
      continue;
    }

    if (word === "u") {
      if (param !== null && !skipping()) {
        const code = param < 0 ? param + 65536 : param;
        out.push(String.fromCharCode(code));
      }

      /* пропускаем uc «дублёров»: обычно \'hh или один символ */
      for (let n = 0; n < uc; n++) {
        if (
          src[i] === "\\" &&
          src[i + 1] === "'" &&
          /^[0-9a-fA-F]{2}$/.test(src.slice(i + 2, i + 4))
        ) {
          i += 4;
        } else if (src[i] === "\\" && src[i + 1] === "{") {
          i += 2;
        } else {
          i += 1;
        }
      }
      continue;
    }

    if (
      word === "par" ||
      word === "line" ||
      word === "sect" ||
      word === "page"
    ) {
      if (!skipping()) newline();
      continue;
    }

    if (word === "tab") {
      if (!skipping()) out.push("\t");
      continue;
    }

    const sym = RTF_SYMBOLS[word];
    if (sym) {
      if (!skipping()) out.push(sym);
      continue;
    }

    /* остальное — форматирование: pard, fs22, lang1049, f0, slleading20 … */
  }

  return out.join("");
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

/* ---------- кириллица, прочитанная как Windows-1252 ---------- */

const WORD_RE = /[A-Za-z\u00C0-\u00FF\u00A8\u00B8]+/g;
const BROKEN_WORD_RE = /^[\u00C0-\u00FF\u00A8\u00B8]+$/;

const toCyrillic = (ch: string): string => {
  if (ch === "\u00A8") return "Ё";
  if (ch === "\u00B8") return "ё";
  /* 0xC0–0xFF в Windows-1251 — это подряд «А»–«я» */
  return String.fromCharCode(ch.charCodeAt(0) - 0xc0 + 0x0410);
};

/** «íàñëàæäàòüñÿ» → «наслаждаться». Слова вроде café не меняются. */
export function repairCyrillic(text: string): string {
  const words = text.match(WORD_RE) ?? [];
  const isBroken = words.some((w) => w.length >= 3 && BROKEN_WORD_RE.test(w));
  if (!isBroken) return text;

  return text.replace(WORD_RE, (word) =>
    BROKEN_WORD_RE.test(word) ? Array.from(word, toCyrillic).join("") : word,
  );
}

/* ---------- точка входа для WordsTab ---------- */

export function decodeFile(bytes: Uint8Array, name: string): DecodedFile {
  const head = latin1(bytes.subarray(0, 64)).trimStart();
  const isRtf = /\.rtf$/i.test(name) || head.startsWith("{\\rtf");

  return isRtf
    ? { text: repairCyrillic(rtfToText(bytes)), format: "RTF" }
    : {
        text: repairCyrillic(decodeText(bytes)),
        format: "текст (UTF-8 / Windows-1251)",
      };
}
