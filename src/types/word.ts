export type Word = {
  id: string;
  en: string;
  ru: string;
  folder: string;
  ok: number;
  fail: number;
};

/** 'guest' или uid пользователя Яндекса. */
export type Scope = string;

export type ScopeData = {
  words: Word[];
  folders: string[];
};
