export const FOLDER_TEXT = {
  title: "Папки",
  subtitle: "Слова можно разложить по темам и тренировать по одной",

  createPlaceholder: "Название новой папки",
  createSubmit: "Создать",
  createEmpty: "Введите название папки.",
  createDupe: "Такая папка уже есть.",

  empty: "Папок пока нет. Создайте первую — например, «Зима».",
  noWordsInFolder: "В этой папке пока нет слов.",

  wordCount: (n: number) => "слов: " + n,
  renameTitle: "Переименовать",
  deleteTitle: "Удалить папку",
  addWordsTitle: "Добавить слова",

  assignTitle: "Слова в папке",
  assignSearchPlaceholder: "Поиск по слову или переводу",
  assignEmpty: "Ничего не найдено.",
  assignSelected: (n: number) => "Выбрано: " + n,
  assignSave: "Сохранить",
  assignCancel: "Отмена",
  assignSelectAll: "Выбрать все",
  assignClear: "Снять выделение",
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
  backToList: "К папкам",
  viewWords: "Смотреть слова",
  folderSearchPlaceholder: "Поиск по словам папки",
  folderEmpty: "В этой папке пока нет слов.",
  folderNoMatch: "Ничего не найдено.",
  openInWordsTab: "Открыть в «Словах»",

  exists: "Папка с таким названием уже есть.",
  created: (name: string) => "Папка «" + name + "» создана.",
  renamed: (from: string, to: string) =>
    "Папка «" + from + "» переименована в «" + to + "».",
  deleted: (name: string) => "Папка «" + name + "» удалена.",
  renamePrompt: "Новое название папки",
  deleteConfirm: (name: string) =>
    "Удалить папку «" + name + "»? Слова останутся, но без папки.",
  assignDone: (name: string, added: number, removed: number) =>
    "Папка «" + name + "»: добавлено " + added + ", убрано " + removed,
} as const;

export const CARD =
  "rounded-3xl border border-line bg-card p-4.5 shadow-card desk:p-6";

export const FIELD =
  "min-h-11.5 min-w-0 rounded-xl border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft";

export const BUTTON =
  "inline-flex min-h-9.5 cursor-pointer items-center justify-center rounded-xl border px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45";

export const BUTTON_GHOST =
  BUTTON +
  " border-line bg-transparent text-ink hover:border-line-strong hover:bg-panel";

export const BUTTON_PRIMARY =
  BUTTON +
  " border-transparent bg-accent text-accent-contrast hover:bg-accent-hover";

export const ICON_BUTTON =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-xl text-muted transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

export const SECTION_TITLE =
  "inline-flex items-center gap-2 text-lg font-bold tracking-[-0.02em]";

export const EMPTY_BOX = "flex flex-col items-center px-4 py-11 text-center";
