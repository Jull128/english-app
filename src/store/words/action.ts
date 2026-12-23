import { GUEST_SCOPE } from "../../constants";
import {
  clean,
  cleanFolder,
  makeWord,
  pairKey,
  parseFolders,
  parseWords,
} from "../../lib";
import type { SetStoreState } from "../../shared";
import type { Scope, ScopeData } from "../../types";
import { EMPTY_SCOPE_DATA, WORDS_INITIAL_STATE } from "./state";
import type {
  AddFolder,
  AddPairs,
  AddWord,
  AssignToFolder,
  DeleteFolder,
  DeleteWord,
  DeleteWords,
  DropScopes,
  EnsureFolder,
  MergeFromCloud,
  MergeFromImport,
  RecordAnswer,
  RenameFolder,
  Reset,
  SetScope,
  SetWordsFolder,
  UpdateWord,
  WordsActions,
  WordsStore,
} from "./types";

export const action = (set: SetStoreState<WordsStore>): WordsActions => {
  /* Единственная точка записи в data[scope].
     updater возвращает null — значит изменения не нужны. */
  const update = (
    updater: (current: ScopeData) => ScopeData | null,
  ): boolean => {
    let changed = false;

    set((state) => {
      const current = state.data[state.scope] ?? EMPTY_SCOPE_DATA;
      const next = updater(current);
      if (!next) return state;

      changed = true;
      return { ...state, data: { ...state.data, [state.scope]: next } };
    });

    return changed;
  };

  /* ================= скоуп ================= */

  const setScope: SetScope = (scope) => {
    set((state) => {
      if (!scope || scope === state.scope) return state;

      /* Скоуп создаётся пустым, если его ещё не было */
      const data = state.data[scope]
        ? state.data
        : { ...state.data, [scope]: EMPTY_SCOPE_DATA };

      return { ...state, scope, data };
    });
  };

  /* ================= слова ================= */

  const addWord: AddWord = (rawEn, rawRu, rawFolder) => {
    const en = clean(rawEn);
    const ru = clean(rawRu);
    if (!en || !ru) return false;

    const folder = cleanFolder(rawFolder);
    const key = pairKey(en, ru, folder);

    return update((current) => {
      if (current.words.some((w) => pairKey(w.en, w.ru, w.folder) === key)) {
        return null;
      }
      return {
        ...current,
        words: [...current.words, makeWord(en, ru, folder)],
      };
    });
  };

  const addPairs: AddPairs = (pairs, rawFolder) => {
    const folder = cleanFolder(rawFolder);
    let added = 0;
    let dupes = 0;

    update((current) => {
      const words = [...current.words];
      const seen = new Set(words.map((w) => pairKey(w.en, w.ru, w.folder)));

      for (const p of pairs) {
        const en = clean(p.en);
        const ru = clean(p.ru);
        if (!en || !ru) continue;

        const key = pairKey(en, ru, folder);
        if (seen.has(key)) {
          dupes += 1;
          continue;
        }

        seen.add(key);
        words.push(makeWord(en, ru, folder));
        added += 1;
      }

      return added > 0 ? { ...current, words } : null;
    });

    return { added, dupes };
  };

  const updateWord: UpdateWord = (id, patch) => {
    let conflict = false;

    const changed = update((current) => {
      const target = current.words.find((w) => w.id === id);
      if (!target) return null;

      const next = {
        ...target,
        en: patch.en !== undefined ? clean(patch.en) || target.en : target.en,
        ru: patch.ru !== undefined ? clean(patch.ru) || target.ru : target.ru,
        folder:
          patch.folder !== undefined
            ? cleanFolder(patch.folder)
            : target.folder,
      };

      /* Правка не должна превращать пару в дубликат другой */
      const key = pairKey(next.en, next.ru, next.folder);
      if (
        current.words.some(
          (w) => w.id !== id && pairKey(w.en, w.ru, w.folder) === key,
        )
      ) {
        conflict = true;
        return null;
      }

      return {
        ...current,
        words: current.words.map((w) => (w.id === id ? next : w)),
      };
    });

    return changed && !conflict;
  };

  const deleteWord: DeleteWord = (id) => {
    update((current) => {
      const words = current.words.filter((w) => w.id !== id);
      return words.length === current.words.length
        ? null
        : { ...current, words };
    });
  };

  const deleteWords: DeleteWords = (ids) => {
    const drop = new Set(ids);

    update((current) => {
      const words = current.words.filter((w) => !drop.has(w.id));
      return words.length === current.words.length
        ? null
        : { ...current, words };
    });
  };

  const recordAnswer: RecordAnswer = (id, correct) => {
    update((current) => {
      let found = false;

      const words = current.words.map((w) => {
        if (w.id !== id) return w;
        found = true;
        return {
          ...w,
          ok: w.ok + (correct ? 1 : 0),
          fail: w.fail + (correct ? 0 : 1),
        };
      });

      return found ? { ...current, words } : null;
    });
  };

  /* ================= импорт и облако ================= */

  const mergeFromImport: MergeFromImport = (raw) => {
    const incoming = parseWords(raw);
    let added = 0;

    update((current) => {
      const words = [...current.words];
      const seen = new Set(words.map((w) => pairKey(w.en, w.ru, w.folder)));

      for (const w of incoming) {
        const key = pairKey(w.en, w.ru, w.folder);
        if (seen.has(key)) continue;

        seen.add(key);
        words.push(w);
        added += 1;
      }

      return added > 0 ? { ...current, words } : null;
    });

    return added;
  };

  const mergeFromCloud: MergeFromCloud = (rawWords, rawFolders) => {
    const incomingWords = parseWords(rawWords);
    const incomingFolders = parseFolders(rawFolders);

    let added = 0;
    let foldersAdded = 0;

    update((current) => {
      const words = [...current.words];
      const seen = new Set(words.map((w) => pairKey(w.en, w.ru, w.folder)));

      /* Файл на Диске — внешние данные: слова с чужими полями отбрасываются
         в parseWords, папки нормализуются через cleanFolder ниже. */
      for (const w of incomingWords) {
        const key = pairKey(w.en, w.ru, w.folder);
        if (seen.has(key)) continue;

        seen.add(key);
        words.push(w);
        added += 1;
      }

      const folders = [...current.folders];
      const known = new Set(folders);

      for (const raw of incomingFolders) {
        const f = cleanFolder(raw);
        if (!f || known.has(f)) continue;
        known.add(f);
        folders.push(f);
        foldersAdded += 1;
      }

      return added > 0 || foldersAdded > 0
        ? { ...current, words, folders }
        : null;
    });

    return { added, folders: foldersAdded };
  };

  /* ================= папки ================= */

  /* Создаёт папку, если её ещё нет. true — папка действительно появилась. */
  const ensureFolder: EnsureFolder = (rawName) => {
    const name = cleanFolder(rawName);
    if (!name) return false;

    return update((current) =>
      current.folders.includes(name)
        ? null
        : { ...current, folders: [...current.folders, name] },
    );
  };

  /* Историческое имя: в старой версии стор хранил список папок отдельно,
     теперь имена выводятся из слов, и addFolder — синоним ensureFolder. */
  const addFolder: AddFolder = ensureFolder;

  /* Панель «Добавить слова»: отмеченные слова попадают в папку,
     снятые — уходят из неё. У слова одна папка, поэтому перенос из чужой
     папки считается добавлением. */
  const assignToFolder: AssignToFolder = (rawFolder, ids) => {
    const folder = cleanFolder(rawFolder);
    const target = new Set(ids);

    let added = 0;
    let removed = 0;

    update((current) => {
      const words = current.words.map((w) => {
        const inTarget = target.has(w.id);

        if (inTarget && w.folder !== folder) {
          added += 1;
          return { ...w, folder };
        }

        if (!inTarget && w.folder === folder) {
          removed += 1;
          return { ...w, folder: "" };
        }

        return w;
      });

      return added > 0 || removed > 0 ? { ...current, words } : null;
    });

    return { added, removed };
  };

  const renameFolder: RenameFolder = (rawFrom, rawTo) => {
    const from = cleanFolder(rawFrom);
    const to = cleanFolder(rawTo);
    if (!from || !to || from === to) return;

    update((current) => {
      const folders = Array.from(
        new Set(current.folders.map((f) => (f === from ? to : f))),
      );
      const words = current.words.map((w) =>
        w.folder === from ? { ...w, folder: to } : w,
      );

      return { ...current, words, folders };
    });
  };

  /* Слова остаются, папка снимается */
  const deleteFolder: DeleteFolder = (rawName) => {
    const name = cleanFolder(rawName);
    if (!name) return;

    update((current) => {
      const folders = current.folders.filter((f) => f !== name);
      const words = current.words.map((w) =>
        w.folder === name ? { ...w, folder: "" } : w,
      );

      return { ...current, words, folders };
    });
  };

  /* Простое назначение: перечисленным словам выставляется папка,
     остальные не трогаются. Для панели assign используйте assignToFolder. */
  const setWordsFolder: SetWordsFolder = (ids, rawFolder) => {
    const folder = cleanFolder(rawFolder);
    const target = new Set(ids);

    update((current) => {
      let touched = false;

      const words = current.words.map((w) => {
        if (!target.has(w.id) || w.folder === folder) return w;
        touched = true;
        return { ...w, folder };
      });

      return touched ? { ...current, words } : null;
    });
  };

  /* ================= сброс ================= */

  /* Очищает текущий скоуп: слова и папки пусты, скоуп остаётся прежним.
     В отличие от clearScope не переключает на guest и не удаляет ключ data. */
  const reset: Reset = () => {
    set((state) => ({
      ...state,
      data: { ...state.data, [state.scope]: EMPTY_SCOPE_DATA },
    }));
  };

  /* Удаляет данные одного скоупа (выход из аккаунта). */
  const clearScope = () => {
    set((state) => {
      const scope = state.scope;
      if (!state.data[scope]) return state;

      const data = { ...state.data };
      delete data[scope];

      return {
        ...state,
        scope: GUEST_SCOPE,
        data: {
          ...data,
          [GUEST_SCOPE]: data[GUEST_SCOPE] ?? EMPTY_SCOPE_DATA,
        },
      };
    });
  };

  /* Выход: сносим перечисленные скоупы, возвращаемся к гостю.
     Гостевые слова при этом сохраняются — их писал сам пользователь. */
  const dropScopes: DropScopes = (scopes) => {
    set((state) => {
      const drop = new Set(scopes);
      if (drop.size === 0) return state;

      const data: Record<Scope, ScopeData> = {};
      for (const [key, value] of Object.entries(state.data)) {
        if (!drop.has(key)) data[key] = value;
      }

      data[GUEST_SCOPE] = data[GUEST_SCOPE] ?? EMPTY_SCOPE_DATA;

      const scope = drop.has(state.scope) ? GUEST_SCOPE : state.scope;

      return { ...state, scope, data };
    });
  };

  const clearAllData = () => {
    set((state) => ({
      ...state,
      ...WORDS_INITIAL_STATE,
      data: { ...WORDS_INITIAL_STATE.data },
    }));
  };

  return {
    setScope,
    addWord,
    addPairs,
    updateWord,
    deleteWord,
    deleteWords,
    mergeFromImport,
    mergeFromCloud,
    recordAnswer,
    ensureFolder,
    addFolder,
    assignToFolder,
    renameFolder,
    deleteFolder,
    setWordsFolder,
    reset,
    clearScope,
    dropScopes,
    clearAllData,
  };
};
