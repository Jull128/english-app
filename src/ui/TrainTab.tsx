import { QUESTION_LABEL, TRAIN_MODES, TRAIN_TEXT } from "../constants";
import { NO_FOLDER, norm } from "../lib";
import { useTrainScope, useTrainSession } from "../hooks";
import { Sparkle } from "../assets";

export const TrainTab = () => {
  const sc = useTrainScope();
  const s = useTrainSession();

  if (!s.session) {
    const hint =
      sc.words.length === 0
        ? TRAIN_TEXT.hintNoWords
        : sc.empty
          ? TRAIN_TEXT.hintEmptyScope
          : sc.fewWords
            ? TRAIN_TEXT.hintFewWords
            : TRAIN_TEXT.hintDefault;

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
              {TRAIN_TEXT.scopeLabel}
            </label>
            <select
              id="scope-select"
              className="min-h-[46px] min-w-0 flex-[1_1_220px] cursor-pointer appearance-none rounded-[14px] border border-line bg-panel bg-no-repeat px-3.5 py-2.5 pr-10 text-base text-ink outline-none transition [background-image:linear-gradient(45deg,transparent_50%,var(--muted)_50%),linear-gradient(135deg,var(--muted)_50%,transparent_50%)] [background-position:calc(100%_-_21px)_50%,calc(100%_-_16px)_50%] [background-size:5px_5px] hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
              value={sc.scope}
              onChange={(e) => sc.setScope(e.target.value)}
            >
              <option value="">{TRAIN_TEXT.allWords(sc.words.length)}</option>
              {sc.names.map((f) => (
                <option key={f} value={f}>
                  {f} ({sc.counts.get(f) ?? 0})
                </option>
              ))}
              {sc.noFolderCount > 0 && (
                <option value={NO_FOLDER}>
                  {TRAIN_TEXT.withoutFolder(sc.noFolderCount)}
                </option>
              )}
            </select>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-3">
            {TRAIN_MODES.map((m) => (
              <button
                key={m.id}
                className="flex cursor-pointer flex-col items-start gap-1.5 rounded-[18px] border border-line bg-panel p-5 text-left text-ink transition hover:-translate-y-0.5 hover:border-accent hover:bg-accent-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-45"
                type="button"
                disabled={sc.empty}
                onClick={() => s.start(m.id, sc.scope)}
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

          <p className="mt-3 text-[13px] text-muted">{hint}</p>
        </div>
      </section>
    );
  }

  /* ================= результаты ================= */
  if (s.finished) {
    const perfect = s.correct === s.total;

    return (
      <section className="w-full">
        <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
          <p className="mt-7 mb-1.5 text-center text-[clamp(64px,14vw,104px)] leading-none font-extrabold tracking-[-0.06em] text-accent">
            {s.percent}%
          </p>
          <h2 className="m-0 mb-1.5 text-center text-[26px] tracking-[-0.03em]">
            {perfect ? TRAIN_TEXT.resultsPerfect : TRAIN_TEXT.resultsTitle}
          </h2>
          <p className="mt-0 mb-7 text-center text-muted">
            {TRAIN_TEXT.resultsScore(s.correct, s.total)}
          </p>

          <div className="mb-5 flex flex-wrap justify-center gap-2.5">
            {s.wrongIds.length > 0 && (
              <button
                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
                type="button"
                onClick={s.repeatWrong}
              >
                {TRAIN_TEXT.repeatWrong(s.wrongIds.length)}
              </button>
            )}

            <button
              className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-[14px] border border-line bg-transparent px-5 py-2.5 text-[15px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              onClick={s.quit}
            >
              {TRAIN_TEXT.newTraining}
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* ================= вопрос ================= */
  const q = s.current;
  if (!q || !s.session) return null;

  const field = s.session.mode === "en-ru" ? "ru" : "en";
  const answerText = q.word[field];

  const scopeSuffix =
    s.session.scope === NO_FOLDER
      ? TRAIN_TEXT.withoutFolderSuffix
      : s.session.scope
        ? TRAIN_TEXT.scopeSuffix(s.session.scope)
        : "";

  return (
    <section className="w-full">
      <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
        <div className="flex items-center justify-between gap-3 text-sm font-medium text-muted tabular-nums">
          <span>
            {TRAIN_TEXT.questionCounter(s.index + 1, s.total)}
            {scopeSuffix}
          </span>
          <button
            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
            type="button"
            onClick={s.quit}
          >
            {TRAIN_TEXT.quit}
          </button>
        </div>

        <div
          className="mt-3.5 h-[7px] overflow-hidden rounded-[7px] bg-panel"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-[inherit] bg-accent transition-[width] duration-300 ease-in-out"
            style={{
              width: ((s.index + (s.answered ? 1 : 0)) / s.total) * 100 + "%",
            }}
          />
        </div>

        <p className="mt-11 mb-1.5 text-center text-[15px] text-muted">
          {QUESTION_LABEL[s.session.mode]}
        </p>
        <p className="m-0 mb-10 text-center text-[clamp(32px,7vw,54px)] leading-[1.15] font-extrabold tracking-[-0.04em] [overflow-wrap:anywhere]">
          {s.session.mode === "en-ru" ? q.word.en : q.word.ru}
        </p>

        {s.session.mode === "spell" ? (
          <form
            className="flex flex-wrap gap-2.5"
            onSubmit={s.onSubmitSpell}
            autoComplete="off"
          >
            <input
              className="min-h-[58px] min-w-0 flex-[1_1_220px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-xl text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
              value={s.typed}
              onChange={(e) => s.setTyped(e.target.value)}
              placeholder={TRAIN_TEXT.placeholderSpell}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              disabled={s.answered}
              autoFocus
            />
            <button
              className="inline-flex min-h-[58px] flex-[0_1_auto] cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="submit"
              disabled={s.answered}
            >
              {TRAIN_TEXT.check}
            </button>
          </form>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-2.5">
            {q.options.map((opt) => {
              let cls =
                "min-h-16 cursor-pointer rounded-[16px] border border-line bg-panel px-[18px] py-3.5 text-left text-base font-semibold text-ink transition [overflow-wrap:anywhere] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent ";

              if (s.answered) {
                if (norm(opt) === norm(answerText))
                  cls += "border-ok bg-ok-soft text-ok ";
                else if (s.chosen !== null && norm(opt) === norm(s.chosen))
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
                  disabled={s.answered}
                  onClick={() => s.choose(opt)}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {s.answered && (
          <div
            className={
              "mt-3.5 rounded-[14px] px-[18px] py-3.5 font-semibold [overflow-wrap:anywhere] " +
              (s.lastCorrect ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad")
            }
          >
            {s.lastCorrect
              ? TRAIN_TEXT.correct
              : TRAIN_TEXT.wrongAnswer(answerText)}
          </div>
        )}

        {s.answered && (
          <button
            className="mt-3.5 inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
            id="next-btn"
            type="button"
            onClick={s.next}
          >
            {s.isLast ? TRAIN_TEXT.showResult : TRAIN_TEXT.next}
          </button>
        )}
      </div>
    </section>
  );
};
