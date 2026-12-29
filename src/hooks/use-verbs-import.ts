import { useCallback, useState, type ChangeEvent } from "react";
import { VERB_DELIM_AUTO } from "../constants";
import { decodeFile } from "../lib/rtf";
import { delimSymbol, parseVerbLines } from "../utils";
import { useSaveCloudMutation } from "~/api";
import { useVerbsStore } from "~/store";
import { useTabStatus } from "./use-tab-status";

export const useVerbsImport = () => {
  const { mutateAsync: saveCloud } = useSaveCloudMutation();
  const addMany = useVerbsStore.use.addMany();
  const { push } = useTabStatus();
  /* Оба разделителя — просто string: в <select> лежат значения из
     VERB_FORM_DELIMITERS / VERB_RU_DELIMITERS, так что сужение не нужно */
  const [formDelim, setFormDelim] = useState<string>(VERB_DELIM_AUTO);
  const [ruDelim, setRuDelim] = useState<string>(VERB_DELIM_AUTO);

  const pickFile = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;

      try {
        const buf = await file.arrayBuffer();
        const { text, format } = decodeFile(new Uint8Array(buf), file.name);
        const parsed = parseVerbLines(text, formDelim, ruDelim);

        if (parsed.rows.length === 0) {
          push({
            kind: "bad",
            text:
              "Не найдено ни одного глагола. В строке нужны три формы и перевод. Формат: " +
              format +
              ".",
          });
          return;
        }

        const { added, dupes } = addMany(parsed.rows);

        push({
          kind: "ok",
          text:
            "Добавлено: " +
            added +
            ", дубликатов: " +
            dupes +
            ", пропущено строк: " +
            parsed.skipped +
            " · формы: «" +
            delimSymbol(parsed.formDelim) +
            "» · перевод: «" +
            delimSymbol(parsed.ruDelim) +
            "» · формат: " +
            format,
        });

        saveCloud();
      } catch {
        push({ kind: "bad", text: "Не удалось прочитать файл." });
      }
    },
    [addMany, formDelim, push, ruDelim],
  );

  return {
    formDelim,
    setFormDelim,
    ruDelim,
    setRuDelim,
    pickFile,
  };
};
