import { useMemo, useState, type FormEvent } from "react";
import { useStore } from "../store";
import {
  folderCounts,
  folderNames,
  inScope,
  NO_FOLDER,
  norm,
  shuffle,
  spellMatches,
  uniqByText,
} from "../lib/words";
import type { Word } from "../lib/words";
import { Sparkle } from "../assets";

type Mode = "en-ru" | "ru-en" | "spell";

const QUESTION_LABEL: Record<Mode, string> = {
  "en-ru": "Переведите на русский",
  "ru-en": "Выберите английское слово",
  spell: "Напишите по-английски",
};

const MODES: Array<{
  id: Mode;
  label: string;
  sample: string;
  description: string;
}> = [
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

type Question = { word: Word; options: string[] };
type Session = { mode: Mode; scope: string; questions: Question[] };

/* Дистракторы берём сначала из той же области (папки),
   затем добираем из всех слов. */
function buildQuestions(pool: Word[], all: Word[], mode: Mode): Question[] {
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

export const TrainTab = () => {
  const { words, folders, recordAnswer } = useStore();

  const [scope, setScope] = useState("");
  const [session, setSession] = useState<Session | null>(null);

  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);

  const [answered, setAnswered] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [lastCorrect, setLastCorrect] = useState(false);

  const [finished, setFinished] = useState(false);

  const names = useMemo(() => folderNames(folders, words), [folders, words]);
  const counts = useMemo(() => folderCounts(words), [words]);
  const noFolderCount = useMemo(
    () => words.filter((w) => !w.folder).length,
    [words],
  );

  const pool = useMemo(
    () => words.filter((w) => inScope(w, scope)),
    [words, scope],
  );

  const current = session ? session.questions[index] : null;

  /* ---------- запуск ---------- */
  const start = (mode: Mode, scopeValue: string, source?: Word[]) => {
    const base = source ?? words.filter((w) => inScope(w, scopeValue));
    if (base.length === 0) return;

    setSession({
      mode,
      scope: scopeValue,
      questions: buildQuestions(base, words, mode),
    });
    setIndex(0);
    setCorrect(0);
    setWrongIds([]);
    setAnswered(false);
    setChosen(null);
    setTyped("");
    setLastCorrect(false);
    setFinished(false);
  };

  const quit = () => {
    setSession(null);
    setFinished(false);
  };

  /* ---------- ответ ---------- */
  const applyAnswer = (ok: boolean, word: Word) => {
    recordAnswer(word.id, ok);
    setAnswered(true);
    setLastCorrect(ok);

    if (ok) setCorrect((c) => c + 1);
    else
      setWrongIds((prev) =>
        prev.includes(word.id) ? prev : [...prev, word.id],
      );
  };

  const onChoose = (option: string) => {
    if (answered || !current || !session) return;
    setChosen(option);
    const field = session.mode === "en-ru" ? "ru" : "en";
    applyAnswer(norm(option) === norm(current.word[field]), current.word);
  };

  const onSubmitSpell = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (answered || !current || !session) return;
    if (!typed.trim()) return;
    applyAnswer(spellMatches(typed, current.word.en), current.word);
  };

  const onNext = () => {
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
  };

  /* ================= выбор режима ================= */
  if (!session) {
    const empty = pool.length === 0;
    const fewWords = pool.length > 0 && pool.length < 4;

    return (
      <section className="w-full">
        <div className="card">
          <div className="scope-row">
            <label className="scope-label" htmlFor="scope-select">
              <Sparkle className="list-icon" width={16} height={16} />
              Тренировать
            </label>
            <select
              id="scope-select"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
            >
              <option value="">Все слова ({words.length})</option>
              {names.map((f) => (
                <option key={f} value={f}>
                  {f} ({counts.get(f) ?? 0})
                </option>
              ))}
              {noFolderCount > 0 && (
                <option value={NO_FOLDER}>Без папки ({noFolderCount})</option>
              )}
            </select>
          </div>

          <div className="modes">
            {MODES.map((m) => (
              <button
                key={m.id}
                className="mode-btn"
                type="button"
                disabled={empty}
                onClick={() => start(m.id, scope)}
              >
                <span className="mode-sample" aria-hidden="true">
                  {m.sample}
                </span>
                <span className="mode-title">{m.label}</span>
                <span className="mode-description">{m.description}</span>
              </button>
            ))}
          </div>

          <p className="hint">
            {words.length === 0
              ? "Сначала добавьте слова во вкладке «Слова»."
              : empty
                ? "В выбранной области нет слов."
                : fewWords
                  ? "В области мало слов — в вариантах ответа может быть меньше четырёх."
                  : "В режиме «Проверка написания» принимаются варианты через слэш: color/colour."}
          </p>
        </div>
      </section>
    );
  }

  /* ================= результаты ================= */
  if (finished) {
    const total = session.questions.length;
    const percent = total ? Math.round((correct / total) * 100) : 0;

    return (
      <section className="w-full">
        <div className="card">
          <p className="result-score">{percent}%</p>
          <h2 className="result-title">
            {correct === total ? "Отлично!" : "Тренировка завершена"}
          </h2>
          <p className="result-text">
            Правильно {correct} из {total}
          </p>

          <div className="result-actions">
            {wrongIds.length > 0 && (
              <button
                className="btn primary"
                type="button"
                onClick={() => {
                  const repeat = words.filter((w) => wrongIds.includes(w.id));
                  start(session.mode, session.scope, repeat);
                }}
              >
                Повторить ошибки ({wrongIds.length})
              </button>
            )}

            <button className="btn ghost" type="button" onClick={quit}>
              Новая тренировка
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* ================= вопрос ================= */
  const q = current;
  if (!q) return null;

  const field = session.mode === "en-ru" ? "ru" : "en";
  const answerText = q.word[field];

  return (
    <section className="w-full">
      <div className="card">
        <div className="quiz-top">
          <span>
            Вопрос {index + 1} из {session.questions.length}
            {session.scope === NO_FOLDER
              ? " · Без папки"
              : session.scope
                ? " · " + session.scope
                : ""}
          </span>
          <button className="btn ghost small" type="button" onClick={quit}>
            Выйти
          </button>
        </div>

        <div className="progress" aria-hidden="true">
          <div
            className="progress-fill"
            style={{
              width:
                ((index + (answered ? 1 : 0)) / session.questions.length) *
                  100 +
                "%",
            }}
          />
        </div>

        <p className="question-label">{QUESTION_LABEL[session.mode]}</p>
        <p className="question-word">
          {session.mode === "en-ru" ? q.word.en : q.word.ru}
        </p>

        {session.mode === "spell" ? (
          <form className="spell" onSubmit={onSubmitSpell} autoComplete="off">
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="Введите слово"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              disabled={answered}
              autoFocus
            />
            <button className="btn primary" type="submit" disabled={answered}>
              Проверить
            </button>
          </form>
        ) : (
          <div className="options">
            {q.options.map((opt) => {
              let cls = "option";
              if (answered) {
                if (norm(opt) === norm(answerText)) cls += " correct";
                else if (chosen !== null && norm(opt) === norm(chosen))
                  cls += " wrong";
              }

              return (
                <button
                  key={opt}
                  className={cls}
                  type="button"
                  disabled={answered}
                  onClick={() => onChoose(opt)}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {answered && (
          <div className={"feedback " + (lastCorrect ? "ok" : "bad")}>
            {lastCorrect ? "Верно!" : "Правильный ответ: " + answerText}
          </div>
        )}

        {answered && (
          <button
            className="btn primary"
            id="next-btn"
            type="button"
            onClick={onNext}
          >
            {index + 1 >= session.questions.length
              ? "Показать результат"
              : "Дальше"}
          </button>
        )}
      </div>
    </section>
  );
};
