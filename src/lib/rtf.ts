/* RTF → простой текст.
   Word пишет тире управляющим словом \emdash, а кириллицу — как \'ef\'f0... .
   Поэтому байты декодируем сами и выбираем кодировку по оценке результата:
   в файлах .rtf из Word \ansicpg часто врёт (объявлен 1252, а текст в 1251). */

export type DecodedFile = { text: string; format: "RTF" | "TXT" };

const SKIP_GROUP =
  /^\{\\(fonttbl|colortbl|stylesheet|info|pict|object|header|footer|footerl|headerr|listtable|listoverridetable|rsidtbl|generator|xmlnstbl|themedata|colorschememapping|latentstyles|datastore|fldinst|filetbl|revtbl|panose|bkmkstart|bkmkend)\b/;

const RTF_SYMBOLS: Record<string, string> = {
  par: "\n",
  line: "\n",
  sect: "\n",
  page: "\n",
  row: "\n",
  tab: "\t",
  cell: "\t",
  emdash: "—",
  endash: "–",
  bullet: "•",
  lquote: "‘",
  rquote: "’",
  ldblquote: "“",
  rdblquote: "”",
  emspace: "\u2003",
  enspace: "\u2002",
  qmspace: "\u2005",
};

const CP1251_MAP: Record<number, string> = {
  0xa8: "Ё",
  0xb8: "ё",
  0xb9: "№",
  0xab: "«",
  0xbb: "»",
  0x96: "–",
  0x97: "—",
  0x85: "…",
  0x93: "“",
  0x94: "”",
  0x91: "‘",
  0x92: "’",
  0xa0: "\u00A0",
  0xb0: "°",
  0xb1: "±",
  0xb7: "·",
};

const CP1252_MAP: Record<number, string> = {
  0x80: "€",
  0x85: "…",
  0x91: "‘",
  0x92: "’",
  0x93: "“",
  0x94: "”",
  0x96: "–",
  0x97: "—",
  0x99: "™",
  0xa0: "\u00A0",
};

export function cp1251Byte(code: number): string {
  if (code < 0x80) return String.fromCharCode(code);
  if (code >= 0xc0) return String.fromCharCode(0x0410 + (code - 0xc0));
  return CP1251_MAP[code] !== undefined ? CP1251_MAP[code] : "";
}

export function cp1252Byte(code: number): string {
  if (code < 0x80) return String.fromCharCode(code);
  return CP1252_MAP[code] !== undefined
    ? CP1252_MAP[code]
    : String.fromCharCode(code);
}

export function latin1(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
  return out;
}

export function cp1251Decode(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += cp1251Byte(bytes[i]);
  return out;
}

export function cp1252Decode(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += cp1252Byte(bytes[i]);
  return out;
}

type ByteDecoder = (code: number) => string;

function parseRtf(src: string, decodeByte: ByteDecoder): string {
  const s = String(src);
  let out = "";
  let i = 0;
  let uc = 1; // сколько символов-заменителей пропустить после \uN
  let skip = 0; // >0 — пропускаем содержимое группы
  const ucStack: number[] = [];

  while (i < s.length) {
    const ch = s[i];

    if (ch === "{") {
      if (skip) {
        skip++;
        i++;
        continue;
      }
      if (
        /^\{\\\*/.test(s.slice(i, i + 4)) ||
        SKIP_GROUP.test(s.slice(i, i + 60))
      ) {
        skip = 1;
        i++;
        continue;
      }
      ucStack.push(uc);
      i++;
      continue;
    }

    if (ch === "}") {
      if (skip) {
        skip--;
        i++;
        continue;
      }
      const prev = ucStack.pop();
      if (prev !== undefined) uc = prev;
      i++;
      continue;
    }

    if (skip) {
      i++;
      continue;
    }

    if (ch === "\\") {
      const next = s[i + 1];
      if (next === undefined) break;

      /* \'ef — байт в кодировке документа */
      if (next === "'") {
        const code = parseInt(s.slice(i + 2, i + 4), 16);
        i += 4;
        if (!Number.isNaN(code)) out += decodeByte(code);
        continue;
      }

      if (next === "\\" || next === "{" || next === "}") {
        out += next;
        i += 2;
        continue;
      }

      if (next === "~") {
        out += "\u00A0";
        i += 2;
        continue;
      }
      if (next === "_") {
        out += "-";
        i += 2;
        continue;
      }
      if (next === "-") {
        i += 2;
        continue;
      }
      if (next === "*") {
        i += 2;
        continue;
      }
      if (next === "\n" || next === "\r") {
        out += "\n";
        i += 2;
        continue;
      }

      /* --- управляющее слово --- */
      let j = i + 1;
      let name = "";
      while (j < s.length && /[a-zA-Z]/.test(s[j])) {
        name += s[j];
        j++;
      }

      const numStart = j;
      if (j < s.length && (s[j] === "-" || (s[j] >= "0" && s[j] <= "9"))) {
        j++;
        while (j < s.length && s[j] >= "0" && s[j] <= "9") j++;
      }
      let param: number | null =
        numStart === j ? null : parseInt(s.slice(numStart, j), 10);
      if (param !== null && Number.isNaN(param)) param = null;

      /* один пробел после управляющего слова — разделитель, а не текст */
      if (s[j] === " ") j++;

      i = j;

      if (name === "u") {
        let code = param === null ? 0xfffd : param;
        if (code < 0) code += 65536;
        out += String.fromCharCode(code);

        /* пропускаем uc символов-заменителей (обычно \'xx) */
        let left = uc;
        while (left > 0 && i < s.length) {
          if (s[i] === "\\" && s[i + 1] === "'") {
            i += 4;
            left--;
          } else if (s[i] === "{" || s[i] === "}") {
            break;
          } else {
            i++;
            left--;
          }
        }
        continue;
      }

      if (name === "uc") {
        uc = param === null ? 1 : Math.max(0, param);
        continue;
      }

      if (name === "bin") {
        i += param || 0;
        continue;
      }

      if (RTF_SYMBOLS[name] !== undefined) {
        out += RTF_SYMBOLS[name];
        continue;
      }

      /* \b \i \fs22 \lang1049 \pard \sa200 ... — форматирование, игнорируем */
      continue;
    }

    if (ch === "\r" || ch === "\n") {
      i++;
      continue;
    }

    out += ch;
    i++;
  }

  return out;
}

/* ================= выбор кодировки ================= */

/* Оценка «похожести на правильный русский текст»:
   кириллица — плюс, латиница с диакритикой (ÀÁÂÃ — признак ошибочного cp1252) — минус,
   символ замены U+FFFD — сильный минус. */
export function scoreDecoded(str: string): number {
  let score = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    if (c >= 0x0400 && c <= 0x04ff) score += 3;
    else if (c === 0xfffd) score -= 5;
    else if (c >= 0x00c0 && c <= 0x00ff) score -= 2;
    else if (c >= 0x0080 && c <= 0x00bf) score -= 1;
  }
  return score;
}

function cleanText(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/* RTF → текст. Пробуем обе кодировки и берём ту, что дала более «русский» результат:
   Word объявляет \ansicpg1252, а кириллицу пишет в 1251 [1]. */
export function rtfToText(src: string): string {
  const s = String(src);
  const declared = /\\ansicpg(\d+)/.exec(s);
  const cp = declared ? parseInt(declared[1], 10) : null;

  const candidates: Array<[ByteDecoder, number]> =
    cp === 1251
      ? [
          [cp1251Byte, 1],
          [cp1252Byte, 0],
        ]
      : [
          [cp1252Byte, 0],
          [cp1251Byte, 0],
        ];

  let bestText = "";
  let bestScore = -Infinity;

  for (const [decoder, bonus] of candidates) {
    const text = parseRtf(s, decoder);
    const score = scoreDecoded(text) + bonus;
    if (score > bestScore) {
      bestScore = score;
      bestText = text;
    }
  }

  return cleanText(bestText);
}

/* ================= файл целиком ================= */

/* Определяем формат и декодируем .txt / .rtf */
export function decodeFile(bytes: Uint8Array, fileName = ""): DecodedFile {
  const head = latin1(bytes.subarray(0, 5));

  if (head.startsWith("{\\rtf") || /\.rtf$/i.test(fileName)) {
    /* latin1 даёт байт-в-байт строку — разбор \'ef\'f0 не ломается */
    return { text: rtfToText(latin1(bytes)), format: "RTF" };
  }

  /* UTF-8 BOM */
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return {
      text: new TextDecoder("utf-8").decode(bytes.subarray(3)),
      format: "TXT",
    };
  }
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return {
      text: new TextDecoder("utf-16le").decode(bytes.subarray(2)),
      format: "TXT",
    };
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return {
      text: new TextDecoder("utf-16be").decode(bytes.subarray(2)),
      format: "TXT",
    };
  }

  const variants = [
    new TextDecoder("utf-8").decode(bytes),
    cp1251Decode(bytes),
    cp1252Decode(bytes),
  ]
    .map((text) => ({ text, score: scoreDecoded(text) }))
    .sort((a, b) => b.score - a.score);

  return { text: variants[0].text, format: "TXT" };
}
