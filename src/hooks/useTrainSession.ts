import { useCallback, useMemo, useState, type FormEvent } from "react";
import { inScope, norm, shuffle, spellMatches, uniqByText } from "../lib";
import { useWordsStore } from "../store";
import { EMPTY_SCOPE_DATA } from "../store";
import type { TrainMode, TrainQuestion, TrainSession } from "../types";
import type { Word } from "../types/word";

/* Дистракторы берём сначала из той же области (папки),
   затем добираем из всех слов. */
function buildQuestions(
  pool: Word[],
  all: Word[],
  mode: TrainMode,
): TrainQuestion[] {
  return shuffle(pool).map((word) => {
    if (mode === "spell") return { word, options: [] };

    const field = mode === "en-ru" ? "ru" : "en";
    const answer = word[field];

    const fromPool = shuffle(pool.filter((w) => w.id !== word.id)).map(
      (w) => w[field],
    );
    const fromAll = shuffle(all.filter((w) => w.id !== word.id)).map(
      (w) => w[field],
    );

    const distractors = uniqByText([...fromPool, ...fromAll])
      .filter((t) => norm(t) !== norm(answer))
      .slice(0, 3);

    return { word, options: shuffle([answer, ...distractors]) };
  });
}

export const useTrainSession = () => {
  const scopeKey = useWordsStore.use.scope();
  const data = useWordsStore.use.data();
  const recordAnswer = useWordsStore.use.recordAnswer();

  const words = (data[scopeKey] ?? EMPTY_SCOPE_DATA).words;

  const [session, setSession] = useState<TrainSession | null>(null);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [lastCorrect, setLastCorrect] = useState(false);
  const [finished, setFinished] = useState(false);

  /* Вопросы живут в сессии: даже если слово удалят во время тренировки,
     сессия не рассыпется. */
  const total = session?.questions.length ?? 0;
  const current = session && index < total ? session.questions[index] : null;
  const isLast = total > 0 && index + 1 >= total;

  const percent = useMemo(
    () => (total ? Math.round((correct / total) * 100) : 0),
    [correct, total],
  );

  const resetProgress = useCallback(() => {
    setIndex(0);
    setCorrect(0);
    setWrongIds([]);
    setAnswered(false);
    setChosen(null);
    setTyped("");
    setLastCorrect(false);
    setFinished(false);
  }, []);

  /* ---------- запуск / выход ---------- */

  const start = useCallback(
    (mode: TrainMode, scopeValue: string, source?: Word[]) => {
      const base = source ?? words.filter((w) => inScope(w, scopeValue));

      if (base.length === 0) return;

      setSession({
        mode,
        scope: scopeValue,
        questions: buildQuestions(base, words, mode),
      });
      resetProgress();
    },
    [words, resetProgress],
  );

  const quit = useCallback(() => {
    setSession(null);
    setFinished(false);
  }, []);

  /* ---------- ответ ---------- */

  const applyAnswer = useCallback(
    (ok: boolean, word: Word) => {
      recordAnswer(word.id, ok);
      setAnswered(true);
      setLastCorrect(ok);

      if (ok) {
        setCorrect((c) => c + 1);
      } else {
        setWrongIds((prev) =>
          prev.includes(word.id) ? prev : [...prev, word.id],
        );
      }
    },
    [recordAnswer],
  );

  const choose = useCallback(
    (option: string) => {
      if (answered || !current || !session) return;

      setChosen(option);

      const field = session.mode === "en-ru" ? "ru" : "en";
      applyAnswer(norm(option) === norm(current.word[field]), current.word);
    },
    [answered, current, session, applyAnswer],
  );

  const onSubmitSpell = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (answered || !current) return;

      const value = typed.trim();
      if (!value) return;

      applyAnswer(spellMatches(value, current.word.en), current.word);
    },
    [answered, current, typed, applyAnswer],
  );

  /* ---------- переход ---------- */

  const next = useCallback(() => {
    if (!session) return;

    if (index + 1 >= session.questions.length) {
      setFinished(true);
      return;
    }

    setIndex((i) => i + 1);
    setAnswered(false);
    setChosen(null);
    setTyped("");
    setLastCorrect(false);
  }, [session, index]);

  const repeatWrong = useCallback(() => {
    if (!session) return;

    const ids = new Set(wrongIds);
    const repeat = words.filter((w) => ids.has(w.id));

    start(session.mode, session.scope, repeat);
  }, [session, wrongIds, words, start]);

  return {
    /* сессия */
    session,
    current,
    total,
    index,
    isLast,
    percent,
    finished,

    /* прогресс */
    correct,
    wrongIds,
    answered,
    chosen,
    typed,
    lastCorrect,
    setTyped,

    /* действия */
    start,
    quit,
    choose,
    onSubmitSpell,
    next,
    repeatWrong,
  };
};
