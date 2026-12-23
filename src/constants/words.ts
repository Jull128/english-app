export const FILTER_ALL = "";

export const FOLDER_LIST_ID = "folder-list";

export const LIST_ACCEPT =
  ".txt,.rtf,.text,text/plain,application/rtf,text/rtf";
export const JSON_ACCEPT = ".json,application/json";

export const EXPORT_FILE_NAME = "english-words.json";

export const EMPTY_DRAFT = { en: "", ru: "", folder: "" };

export const WORDS_TEXT = {
  dup: "Такая пара уже есть.",
  fileError: "Не удалось прочитать файл.",
  jsonError:
    "Не удалось прочитать файл. Нужен JSON, полученный через «Экспорт».",
  emptyAll: "Пока пусто. Добавьте первое слово в форме выше.",
  emptyFolder: "В этой папке пока нет слов.",
} as const;
