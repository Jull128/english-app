import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { EXPORT_FILE_NAME, WORDS_TEXT } from "../constants";
import {
  DELIMITERS,
  parseListText,
  type DelimiterValue,
} from "../lib/importList";
import { decodeFile } from "../lib/rtf";
import { useWords, useWordsStore } from "../store";
import type { PushStatus } from "./useTabStatus";
import { useSaveCloudMutation } from "~/api";

export const useWordFiles = (push: PushStatus, defaultFolder = "") => {
  const { mutateAsync: saveWords } = useSaveCloudMutation();
  const words = useWords();
  const addPairs = useWordsStore.use.addPairs();
  const mergeFromImport = useWordsStore.use.mergeFromImport();

  const [delim, setDelim] = useState<DelimiterValue>("auto");
  const [importFolder, setImportFolder] = useState(defaultFolder);

  /* e.target.value — просто string; сужаем до DelimiterValue поиском
     по списку опций. Cast не нужен: если значение чужое, просто игнорируем */
  const onDelimChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
    const next = DELIMITERS.find((d) => d.value === e.target.value)?.value;
    if (next) setDelim(next);
    /* либо: const next = e.target.value as DelimiterValue; setDelim(next); */
  }, []);

  /* Провалились в другую папку или вышли в корень — подставляем новую.
     Ручной ввод сбрасывается: иначе слова уедут не туда, куда смотрит
     пользователь (то же поведение, что в useWordForm). */
  useEffect(() => {
    setImportFolder(defaultFolder);
  }, [defaultFolder]);

  /* .txt/.rtf: одна строка — одна пара. Word пишет тире управляющим словом
     \emdash, а кириллицу — байтами windows-1251, поэтому сначала decodeFile,
     потом parseListText; в «авто» выбирается разделитель с лучшим счётом [1]. */
  const pickFile = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      /* сбрасываем значение — иначе тот же файл не выбрать повторно */
      e.target.value = "";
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

        saveWords();
      } catch {
        push({ kind: "bad", text: WORDS_TEXT.fileError });
      }
    },
    [addPairs, delim, importFolder, push],
  );

  const exportJson = useCallback(() => {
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
  const importJson = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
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
    onDelimChange,
    importFolder,
    setImportFolder,
    pickFile,
    exportJson,
    importJson,
  };
};
