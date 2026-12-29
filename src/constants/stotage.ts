export const GUEST_SCOPE = "guest";

export const STORAGE_KEYS = {
  token: "english-trainer.yd.token.v1",
  oauthState: "english-trainer.yd.state.v1",
  profile: "english-trainer.yd.profile.v1",

  /* сторы целиком */
  wordsStore: "english-trainer.words-store.v1",
  cloudStore: "english-trainer.cloud-store.v1",
  verbsStore: "english-trainer.verbs-store.v1",

  /* старые ключи: читаются один раз при первом запуске */
  legacyWords: (scope: string) => "english-trainer.words.v2:" + scope,
  legacyFolders: (scope: string) => "english-trainer.folders.v2:" + scope,

  theme: "english-trainer.theme.v1",
  speech: "english-trainer.speech.v1",
  foldersView: "english-trainer.folders-view.v1",
  wordsViewMode: "english-trainer.words-view.v1",
} as const;
