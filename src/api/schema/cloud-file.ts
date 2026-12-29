import { z } from "zod";

export const wordDTOSchema = z.object({
  id: z.string(),
  en: z.string(),
  ru: z.string(),
  folder: z.string().optional().default(""),
  ok: z.number().int().nonnegative().optional().default(0),
  fail: z.number().int().nonnegative().optional().default(0),
});

/* Три формы + перевод. id необязателен: у записи без id стор
   сгенерирует свой (см. parseSavedVerb) */
export const verbDTOSchema = z.object({
  id: z.string().optional(),
  base: z.string(),
  past: z.string(),
  participle: z.string(),
  ru: z.string(),
});

export const cloudFileDTOSchema = z.object({
  words: z.array(wordDTOSchema).optional().default([]),
  folders: z.array(z.string()).optional().default([]),
  /* Поле появилось позже слов: в файлах, выгруженных старой версией,
     его нет — default([]) читает их как «глаголов нет» */
  verbs: z.array(verbDTOSchema).optional().default([]),
  updatedAt: z.number().optional(),
});

export type CloudFileDTO = z.infer<typeof cloudFileDTOSchema>;
export type VerbDTO = z.infer<typeof verbDTOSchema>;
