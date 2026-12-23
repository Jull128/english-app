import type { Word } from "./word";

export type TrainMode = "en-ru" | "ru-en" | "spell";

export type TrainQuestion = { word: Word; options: string[] };

export type TrainSession = {
  mode: TrainMode;
  scope: string;
  questions: TrainQuestion[];
};

export type TrainModeMeta = {
  id: TrainMode;
  label: string;
  sample: string;
  description: string;
};
