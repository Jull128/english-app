import { useCallback, useRef, useState, type ChangeEvent } from "react";
import { EXPORT_FILE_NAME, WORDS_TEXT } from "../constants";
import { parseListText, type DelimiterValue } from "../lib/importList";
import { decodeFile } from "../lib/rtf";
import { useWords, useWordsStore } from "../store";
import type { PushStatus } from "./useTabStatus";

export const useWordFiles = (push: PushStatus) => {
  const words = useWords();
  const addPairs = useWordsStore.use.addPairs();
  const mergeFromImport = useWordsStore.use.mergeFromImport();

  const [delim, setDelim] = useState<DelimiterValue>("auto");
  const [importFolder, setImportFolder] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);
  const jsonRef = useRef<HTMLInputElement>(null);

  /* .txt/.rtf: одна строка — одна пара. Word пишет тире управляющим словом
     \emdash, а кириллицу — байтами windows-1251, поэтому сначала decodeFile,
     потом parseListText; в «авто» выбирается разделитель с лучшим счётом [1]. */
  const onPickFile = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (fileRef.current) fileRef.current.value = "";
      if (!file) return;

      try {
        const buf = await file.arrayBuffer();
        const { text, format } = decodeFile(new Uint8Array(buf), file.name);
        const parsed = parseListText(text, delim);

        if (parsed.pairs.length === 0) {
          push({
            kind: "bad",
            text:
              "Не найдено ни одной пары. Формат: " +
              format +
              ", разделитель: " +
              parsed.label +
              ".",
          });
          return;
        }

        const { added, dupes } = addPairs(parsed.pairs, importFolder);

        push({
          kind: "ok",
          text:
            "Добавлено: " +
            added +
            ", дубликатов: " +
            dupes +
            ", пропущено строк: " +
            parsed.skipped +
            " · формат: " +
            format +
            " · разделитель: " +
            parsed.label,
        });
      } catch {
        push({ kind: "bad", text: WORDS_TEXT.fileError });
      }
    },
    [addPairs, delim, importFolder, push],
  );

  const onExport = useCallback(() => {
    const blob = new Blob([JSON.stringify(words, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = EXPORT_FILE_NAME;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [words]);

  /* Импорт JSON из «Экспорта»: результат показываем статусом,
     а не модальным alert — как и импорт из .txt */
  const onImportJson = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (jsonRef.current) jsonRef.current.value = "";
      if (!file) return;

      const reader = new FileReader();

      reader.onload = () => {
        try {
          const data: unknown = JSON.parse(String(reader.result));
          if (!Array.isArray(data)) throw new Error("bad");

          push({
            kind: "ok",
            text: "Импортировано слов: " + mergeFromImport(data),
          });
        } catch {
          push({ kind: "bad", text: WORDS_TEXT.jsonError });
        }
      };

      reader.onerror = () => push({ kind: "bad", text: WORDS_TEXT.fileError });
      reader.readAsText(file);
    },
    [mergeFromImport, push],
  );

  return {
    delim,
    setDelim,
    importFolder,
    setImportFolder,
    onPickFile,
    onExport,
    onImportJson,
    fileRef,
    jsonRef,
  };
};
