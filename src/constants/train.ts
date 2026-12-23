import type { TrainMode, TrainModeMeta } from "../types/train";

export const TRAIN_MODES: TrainModeMeta[] = [
  {
    id: "en-ru",
    label: "Слово → перевод",
    sample: "cat → кот",
    description: "Выберите русский перевод",
  },
  {
    id: "ru-en",
    label: "Перевод → слово",
    sample: "кот → cat",
    description: "Найдите английское слово",
  },
  {
    id: "spell",
    label: "Проверка написания",
    sample: "c _ t",
    description: "Напишите слово по памяти",
  },
];

export const QUESTION_LABEL: Record<TrainMode, string> = {
  "en-ru": "Переведите на русский",
  "ru-en": "Выберите английское слово",
  spell: "Напишите по-английски",
};

export const TRAIN_TEXT = {
  scopeLabel: "Тренировать",

  allWords: (n: number) => "Все слова (" + n + ")",
  withoutFolder: (n: number) => "Без папки (" + n + ")",

  hintNoWords: "Сначала добавьте слова во вкладке «Слова».",
  hintEmptyScope: "В выбранной области нет слов.",
  hintFewWords:
    "В области мало слов — в вариантах ответа может быть меньше четырёх.",
  hintDefault:
    "В режиме «Проверка написания» принимаются варианты через слэш: color/colour.",

  scopeSuffix: (name: string) => " · " + name,
  withoutFolderSuffix: " · Без папки",

  questionCounter: (n: number, total: number) => "Вопрос " + n + " из " + total,
  quit: "Выйти",

  placeholderSpell: "Введите слово",
  check: "Проверить",
  correct: "Верно!",
  wrongAnswer: (answer: string) => "Правильный ответ: " + answer,

  next: "Дальше",
  showResult: "Показать результат",

  resultsPerfect: "Отлично!",
  resultsTitle: "Тренировка завершена",
  resultsScore: (correct: number, total: number) =>
    "Правильно " + correct + " из " + total,
  repeatWrong: (n: number) => "Повторить ошибки (" + n + ")",
  newTraining: "Новая тренировка",
} as const;
