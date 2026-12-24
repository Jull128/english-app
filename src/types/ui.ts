export type TabStatus = { kind: "ok" | "bad"; text: string } | null;

export type TabId = "words" | "train" | "folders";

/** Как показывать слова: плитками-карточками или компактными строками. */
export type WordsViewMode = "cards" | "list";
