import { useVerbsForm } from "../../hooks";

const FIELD =
  "min-h-[46px] min-w-0 flex-[1_1_150px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full";

export const VerbForm = () => {
  const {
    onSubmit,
    base,
    setBase,
    past,
    setPast,
    participle,
    setParticiple,
    ru,
    setRu,
  } = useVerbsForm();

  return (
    <form
      className="mb-4 flex flex-wrap items-center gap-2.5 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6"
      onSubmit={onSubmit}
      autoComplete="off"
    >
      <input
        className={FIELD}
        value={base}
        onChange={(e) => setBase(e.target.value)}
        placeholder="V1 — инфинитив"
        aria-label="Первая форма"
        autoComplete="off"
      />
      <input
        className={FIELD}
        value={past}
        onChange={(e) => setPast(e.target.value)}
        placeholder="V2 — Past Simple"
        aria-label="Вторая форма"
        autoComplete="off"
      />
      <input
        className={FIELD}
        value={participle}
        onChange={(e) => setParticiple(e.target.value)}
        placeholder="V3 — Past Participle"
        aria-label="Третья форма"
        autoComplete="off"
      />
      <input
        className={FIELD}
        value={ru}
        onChange={(e) => setRu(e.target.value)}
        placeholder="Перевод"
        aria-label="Перевод"
        autoComplete="off"
      />

      <button
        className="inline-flex min-h-[46px] flex-none cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px max-[520px]:flex-1 max-[520px]:basis-full"
        type="submit"
      >
        Добавить
      </button>
    </form>
  );
};
