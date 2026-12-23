// constants/folders.ts
export const ASSIGN_SEARCH_ID = "assign-search";

export const FOLDER_TEXT = {
  created: (name: string) => "Папка «" + name + "» создана.",
  exists: (name: string) => "Папка «" + name + "» уже есть.",
  existsAlt: (name: string) => "Папка «" + name + "» уже существует.",
  renamed: (from: string, to: string) =>
    "Папка «" + from + "» переименована в «" + to + "».",
  deleted: (name: string) => "Папка «" + name + "» удалена.",
  confirmDelete: (name: string, count: number) =>
    "Удалить папку «" +
    name +
    "»? Слов в ней: " +
    count +
    ". Сами слова останутся, но без папки.",
  confirmDeleteWord: (en: string) => "Удалить слово «" + en + "» полностью?",
  assigned: (name: string, added: number, removed: number) =>
    "Папка «" + name + "»: добавлено " + added + ", убрано " + removed + ".",
  emptyFolder: "В папке пока нет слов. Нажмите «Добавить слова».",
  nothingFound: "Ничего не найдено.",
  noWords: "Слов пока нет — добавьте их во вкладке «Слова».",
} as const;
