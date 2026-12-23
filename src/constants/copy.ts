/* Тексты вкладки «Папки». Держим отдельно от JSX: строк много,
   а компонент должен остаться разметкой. */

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
} as const;

export const RENAME_PROMPT = (name: string): string =>
  "Новое название папки «" + name + "»:";

export const DELETE_FOLDER_CONFIRM = (name: string, count: number): string =>
  "Удалить папку «" +
  name +
  "»?\nСлова останутся в словаре, но без папки (" +
  count +
  " шт.).";

export const DELETE_FOLDER_EMPTY_CONFIRM = (name: string): string =>
  "Удалить папку «" + name + "»? Она пустая.";
