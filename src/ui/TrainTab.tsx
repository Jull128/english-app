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
        <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
          <div className="mb-[18px] flex flex-wrap items-center gap-3">
            <label
              className="inline-flex items-center gap-2 font-bold"
              htmlFor="scope-select"
            >
              <Sparkle
                className="shrink-0 text-accent"
                width={16}
                height={16}
              />
              Тренировать
            </label>
            <select
              id="scope-select"
              className="min-h-[46px] min-w-0 flex-[1_1_220px] cursor-pointer appearance-none rounded-[14px] border border-line bg-panel bg-no-repeat px-3.5 py-2.5 pr-10 text-base text-ink outline-none transition [background-image:linear-gradient(45deg,transparent_50%,var(--muted)_50%),linear-gradient(135deg,var(--muted)_50%,transparent_50%)] [background-position:calc(100%_-_21px)_50%,calc(100%_-_16px)_50%] [background-size:5px_5px] hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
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

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-3">
            {MODES.map((m) => (
              <button
                key={m.id}
                className="flex cursor-pointer flex-col items-start gap-1.5 rounded-[18px] border border-line bg-panel p-5 text-left text-ink transition hover:-translate-y-0.5 hover:border-accent hover:bg-accent-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-45"
                type="button"
                disabled={empty}
                onClick={() => start(m.id, scope)}
              >
                <span
                  className="mb-4 text-[26px] font-extrabold tracking-[-0.03em] text-accent"
                  aria-hidden="true"
                >
                  {m.sample}
                </span>
                <span className="font-bold">{m.label}</span>
                <span className="text-[13px] text-muted">{m.description}</span>
              </button>
            ))}
          </div>

          <p className="mt-3 text-[13px] text-muted">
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
        <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
          <p className="mt-7 mb-1.5 text-center text-[clamp(64px,14vw,104px)] leading-none font-extrabold tracking-[-0.06em] text-accent">
            {percent}%
          </p>
          <h2 className="m-0 mb-1.5 text-center text-[26px] tracking-[-0.03em]">
            {correct === total ? "Отлично!" : "Тренировка завершена"}
          </h2>
          <p className="mt-0 mb-7 text-center text-muted">
            Правильно {correct} из {total}
          </p>

          <div className="mb-5 flex flex-wrap justify-center gap-2.5">
            {wrongIds.length > 0 && (
              <button
                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
                type="button"
                onClick={() => {
                  const repeat = words.filter((w) => wrongIds.includes(w.id));
                  start(session.mode, session.scope, repeat);
                }}
              >
                Повторить ошибки ({wrongIds.length})
              </button>
            )}

            <button
              className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-[14px] border border-line bg-transparent px-5 py-2.5 text-[15px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              onClick={quit}
            >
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
      <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
        <div className="flex items-center justify-between gap-3 text-sm font-medium text-muted tabular-nums">
          <span>
            Вопрос {index + 1} из {session.questions.length}
            {session.scope === NO_FOLDER
              ? " · Без папки"
              : session.scope
                ? " · " + session.scope
                : ""}
          </span>
          <button
            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
            type="button"
            onClick={quit}
          >
            Выйти
          </button>
        </div>

        <div
          className="mt-3.5 h-[7px] overflow-hidden rounded-[7px] bg-panel"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-[inherit] bg-accent transition-[width] duration-300 ease-in-out"
            style={{
              width:
                ((index + (answered ? 1 : 0)) / session.questions.length) *
                  100 +
                "%",
            }}
          />
        </div>

        <p className="mt-11 mb-1.5 text-center text-[15px] text-muted">
          {QUESTION_LABEL[session.mode]}
        </p>
        <p className="m-0 mb-10 text-center text-[clamp(32px,7vw,54px)] leading-[1.15] font-extrabold tracking-[-0.04em] [overflow-wrap:anywhere]">
          {session.mode === "en-ru" ? q.word.en : q.word.ru}
        </p>

        {session.mode === "spell" ? (
          <form
            className="flex flex-wrap gap-2.5"
            onSubmit={onSubmitSpell}
            autoComplete="off"
          >
            <input
              className="min-h-[58px] min-w-0 flex-[1_1_220px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-xl text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="Введите слово"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              disabled={answered}
              autoFocus
            />
            <button
              className="inline-flex min-h-[58px] flex-[0_1_auto] cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="submit"
              disabled={answered}
            >
              Проверить
            </button>
          </form>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-2.5">
            {q.options.map((opt) => {
              let cls =
                "min-h-16 cursor-pointer rounded-[16px] border border-line bg-panel px-[18px] py-3.5 text-left text-base font-semibold text-ink transition [overflow-wrap:anywhere] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent ";

              if (answered) {
                if (norm(opt) === norm(answerText))
                  cls += "border-ok bg-ok-soft text-ok ";
                else if (chosen !== null && norm(opt) === norm(chosen))
                  cls += "border-bad bg-bad-soft text-bad ";
                else cls += "disabled:cursor-default ";
              } else {
                cls += "hover:border-accent hover:bg-accent-soft ";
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
          <div
            className={
              "mt-3.5 rounded-[14px] px-[18px] py-3.5 font-semibold [overflow-wrap:anywhere] " +
              (lastCorrect ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad")
            }
          >
            {lastCorrect ? "Верно!" : "Правильный ответ: " + answerText}
          </div>
        )}

        {answered && (
          <button
            className="mt-3.5 inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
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
