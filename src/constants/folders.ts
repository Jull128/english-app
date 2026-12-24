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
