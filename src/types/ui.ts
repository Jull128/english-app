export type TabStatus = { kind: "ok" | "bad"; text: string } | null;

export type TabId = "words" | "folders" | "verbs" | "train";

/** Как показывать слова: плитками-карточками или компактными строками. */
export type WordsViewMode = "cards" | "list";
