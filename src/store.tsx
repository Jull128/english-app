import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  cleanFolder,
  folderNames,
  loadFolders,
  loadWords,
  makeWord,
  mergeWords,
  normalizeWord,
  saveLocal,
  uniqFolders,
  wordKey,
} from "./lib/words";
import type { Word } from "./lib/words";
import {
  cloudConfigured,
  loadCloud,
  saveCloud,
  signInWithGoogle,
  signOutCloud,
  watchAuth,
} from "./firebase";

export type CloudState =
  | "disabled" // нет конфига Firebase — только localStorage
  | "signedOut" // конфиг есть, вход не выполнен
  | "syncing" // читаем документ из Firestore
  | "ready" // вошли и синхронизированы
  | "error";

export type CloudUser = { uid: string; email: string; name: string };

export type AddPairsResult = { added: number; dupes: number };
export type AssignResult = { added: number; removed: number };

type StoreValue = {
  words: Word[];
  folders: string[];
  cloudState: CloudState;
  user: CloudUser | null;

  ensureFolder: (name: string) => void;
  addWord: (en: string, ru: string, folder: string) => boolean;
  addPairs: (
    pairs: { en: string; ru: string }[],
    folder: string,
  ) => AddPairsResult;
  updateWord: (
    id: string,
    patch: Partial<Pick<Word, "en" | "ru" | "folder">>,
  ) => void;
  deleteWord: (id: string) => void;
  deleteWords: (ids: string[]) => void;
  recordAnswer: (id: string, ok: boolean) => void;

  renameFolder: (from: string, to: string) => boolean;
  deleteFolder: (name: string) => void;
  assignToFolder: (name: string, checkedIds: string[]) => AssignResult;

  mergeFromImport: (incoming: unknown[]) => number;

  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

const StoreContext = createContext<StoreValue | null>(null);

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore используется вне StoreProvider");
  return ctx;
}

const PUSH_DELAY = 800;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [words, setWords] = useState<Word[]>(loadWords);
  const [folders, setFolders] = useState<string[]>(loadFolders);

  const [cloudState, setCloudState] = useState<CloudState>(
    cloudConfigured() ? "signedOut" : "disabled",
  );
  const [user, setUser] = useState<CloudUser | null>(null);

  const uidRef = useRef<string | null>(null);
  const readyRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* актуальные значения для асинхронного чтения из облака */
  const wordsRef = useRef<Word[]>(words);
  const foldersRef = useRef<string[]>(folders);
  useEffect(() => {
    wordsRef.current = words;
  }, [words]);
  useEffect(() => {
    foldersRef.current = folders;
  }, [folders]);

  /* ---------- localStorage при каждом изменении ---------- */
  useEffect(() => {
    saveLocal(words, folders);
  }, [words, folders]);

  /* ---------- отложенная выгрузка в Firestore (только когда вошли) ---------- */
  useEffect(() => {
    if (!readyRef.current) return;
    const uid = uidRef.current;
    if (!uid) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      saveCloud(uid, { words, folders })
        .then(() => setCloudState("ready"))
        .catch(() => setCloudState("error"));
    }, PUSH_DELAY);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [words, folders]);

  /* ---------- состояние входа ---------- */
  useEffect(() => {
    if (!cloudConfigured()) {
      setCloudState("disabled");
      return;
    }

    let cancelled = false;

    const unsub = watchAuth((u) => {
      if (cancelled) return;

      /* не вошли — работаем локально, ничего не создаём */
      if (!u) {
        uidRef.current = null;
        readyRef.current = false;
        setUser(null);
        setCloudState("signedOut");
        return;
      }

      uidRef.current = u.uid;
      readyRef.current = false;
      setUser({ uid: u.uid, email: u.email ?? "", name: u.displayName ?? "" });
      setCloudState("syncing");

      loadCloud(u.uid)
        .then(async (remote) => {
          if (cancelled) return;

          const remoteWords =
            remote && Array.isArray(remote.words)
              ? (remote.words as unknown[])
              : [];
          const remoteFolders =
            remote && Array.isArray(remote.folders)
              ? (remote.folders as unknown[]).filter(
                  (f): f is string => typeof f === "string",
                )
              : [];

          /* объединяем локальное с облачным: ключ en+ru+folder, статистика по максимуму */
          const mergedWords = mergeWords(wordsRef.current, remoteWords);
          const mergedFolders = uniqFolders([
            ...foldersRef.current,
            ...remoteFolders,
          ]);

          setWords(mergedWords);
          setFolders(mergedFolders);

          readyRef.current = true;
          if (cancelled) return;
          setCloudState("ready");

          /* то, что было набрано до входа, сразу поднимаем в облако */
          try {
            await saveCloud(u.uid, {
              words: mergedWords,
              folders: mergedFolders,
            });
          } catch {
            if (!cancelled) setCloudState("error");
          }
        })
        .catch(() => {
          readyRef.current = false;
          if (!cancelled) setCloudState("error");
        });
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  /* ================= операции ================= */

  const ensureFolder = useCallback((name: string) => {
    const n = cleanFolder(name);
    if (!n) return;
    setFolders((prev) => (prev.includes(n) ? prev : [...prev, n]));
  }, []);

  const addWord = useCallback(
    (en: string, ru: string, folder: string): boolean => {
      const e = en.trim();
      const r = ru.trim();
      const f = cleanFolder(folder);
      if (!e || !r) return false;

      const draft = { en: e, ru: r, folder: f };
      const k = wordKey(draft);

      if (words.some((w) => wordKey(w) === k)) {
        if (f) ensureFolder(f);
        return false;
      }

      setWords((prev) => [makeWord(e, r, f), ...prev]);
      if (f) ensureFolder(f);
      return true;
    },
    [words, ensureFolder],
  );

  const addPairs = useCallback(
    (pairs: { en: string; ru: string }[], folder: string): AddPairsResult => {
      const f = cleanFolder(folder);
      const keys = new Set(words.map(wordKey));
      const additions: Word[] = [];
      let dupes = 0;

      pairs.forEach((p) => {
        const w = makeWord(p.en, p.ru, f);
        if (!w.en || !w.ru) return;

        const k = wordKey(w);
        if (keys.has(k)) {
          dupes++;
          return;
        }
        keys.add(k);
        additions.push(w);
      });

      if (f) ensureFolder(f);
      if (additions.length) setWords((prev) => [...additions, ...prev]);

      return { added: additions.length, dupes };
    },
    [words, ensureFolder],
  );

  const updateWord = useCallback(
    (id: string, patch: Partial<Pick<Word, "en" | "ru" | "folder">>) => {
      setWords((prev) =>
        prev.map((w) =>
          w.id === id
            ? { ...w, ...patch, folder: cleanFolder(patch.folder ?? w.folder) }
            : w,
        ),
      );
      if (patch.folder !== undefined) ensureFolder(patch.folder);
    },
    [ensureFolder],
  );

  const deleteWord = useCallback((id: string) => {
    setWords((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const deleteWords = useCallback((ids: string[]) => {
    const set = new Set(ids);
    setWords((prev) => prev.filter((w) => !set.has(w.id)));
  }, []);

  const recordAnswer = useCallback((id: string, ok: boolean) => {
    setWords((prev) =>
      prev.map((w) =>
        w.id === id
          ? { ...w, ok: w.ok + (ok ? 1 : 0), fail: w.fail + (ok ? 0 : 1) }
          : w,
      ),
    );
  }, []);

  const renameFolder = useCallback(
    (from: string, to: string): boolean => {
      const next = cleanFolder(to);
      if (!next || next === from) return false;
      if (folderNames(folders, words).includes(next)) return false;

      setFolders((prev) =>
        uniqFolders(prev.map((f) => (f === from ? next : f))),
      );
      setWords((prev) =>
        prev.map((w) => (w.folder === from ? { ...w, folder: next } : w)),
      );
      return true;
    },
    [folders, words],
  );

  const deleteFolder = useCallback((name: string) => {
    setFolders((prev) => prev.filter((f) => f !== name));
    setWords((prev) =>
      prev.map((w) => (w.folder === name ? { ...w, folder: "" } : w)),
    );
  }, []);

  const assignToFolder = useCallback(
    (name: string, checkedIds: string[]): AssignResult => {
      const set = new Set(checkedIds);
      let added = 0;
      let removed = 0;

      const next = words.map((w) => {
        const checked = set.has(w.id);
        if (checked && w.folder !== name) {
          added++;
          return { ...w, folder: name };
        }
        if (!checked && w.folder === name) {
          removed++;
          return { ...w, folder: "" };
        }
        return w;
      });

      if (added || removed) setWords(next);
      ensureFolder(name);
      return { added, removed };
    },
    [words, ensureFolder],
  );

  const mergeFromImport = useCallback(
    (incoming: unknown[]): number => {
      const keys = new Set(words.map(wordKey));
      const additions: Word[] = [];
      const newFolders: string[] = [];

      incoming.forEach((raw) => {
        const w = normalizeWord(raw);
        if (!w) return;

        const k = wordKey(w);
        if (keys.has(k)) return;

        keys.add(k);
        additions.push(w);
        if (w.folder) newFolders.push(w.folder);
      });

      if (!additions.length) return 0;

      setWords((prev) => [...additions, ...prev]);
      if (newFolders.length)
        setFolders((prev) => uniqFolders([...prev, ...newFolders]));

      return additions.length;
    },
    [words],
  );

  const signIn = useCallback(async () => {
    try {
      await signInWithGoogle();
    } catch (e) {
      const code = (e as { code?: string } | null)?.code ?? "";
      if (
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request"
      ) {
        return; /* пользователь сам закрыл окно — это не ошибка */
      }
      const msg = e instanceof Error ? e.message : "ошибка";
      alert("Не удалось войти: " + msg);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await signOutCloud();
    } catch {
      /* игнорируем */
    }
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      words,
      folders,
      cloudState,
      user,
      ensureFolder,
      addWord,
      addPairs,
      updateWord,
      deleteWord,
      deleteWords,
      recordAnswer,
      renameFolder,
      deleteFolder,
      assignToFolder,
      mergeFromImport,
      signIn,
      signOut,
    }),
    [
      words,
      folders,
      cloudState,
      user,
      ensureFolder,
      addWord,
      addPairs,
      updateWord,
      deleteWord,
      deleteWords,
      recordAnswer,
      renameFolder,
      deleteFolder,
      assignToFolder,
      mergeFromImport,
      signIn,
      signOut,
    ],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}
