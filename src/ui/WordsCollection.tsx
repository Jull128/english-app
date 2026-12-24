import { CatFace, Cross, Pencil } from "../assets";
import type { Word, WordsViewMode } from "../types";

export type WordEditState = {
  id: string | null;
  en: string;
  ru: string;
  folder: string;
  setEn: (v: string) => void;
  setRu: (v: string) => void;
  setFolder: (v: string) => void;
  commit: (w: Word) => void;
  cancel: () => void;
};

type Props = {
  words: Word[];
  mode: WordsViewMode;
  selected: Set<string>;
  onToggle: (id: string) => void;
  onEdit: (w: Word) => void;
  onDelete: (w: Word) => void;
  edit: WordEditState;
  emptyText: string;
};

const INPUT =
  "min-h-[46px] min-w-0 flex-[1_1_160px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft";

const CHIP =
  "max-w-full overflow-hidden rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-semibold text-ellipsis whitespace-nowrap text-accent";

const ICON_BTN =
  "inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

const Stats = ({ ok, fail }: { ok: number; fail: number }) => (
  <div className="flex flex-wrap items-center gap-1.5">
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-bold tabular-nums " +
        (ok > 0 ? "bg-ok-soft text-ok" : "bg-panel text-muted opacity-60")
      }
      title="Правильных ответов"
    >
      <span aria-hidden="true">✓</span>
      {ok}
    </span>
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-bold tabular-nums " +
        (fail > 0 ? "bg-bad-soft text-bad" : "bg-panel text-muted opacity-60")
      }
      title="Ошибочных ответов"
    >
      <span aria-hidden="true">✗</span>
      {fail}
    </span>
  </div>
);

const Actions = ({
  word,
  onEdit,
  onDelete,
}: {
  word: Word;
  onEdit: (w: Word) => void;
  onDelete: (w: Word) => void;
}) => (
  <div className="flex shrink-0 gap-0.5">
    <button
      className={ICON_BTN + " hover:bg-accent-soft hover:text-accent"}
      type="button"
      title="Редактировать"
      onClick={() => onEdit(word)}
    >
      <Pencil width={16} height={16} />
    </button>
    <button
      className={ICON_BTN + " hover:bg-bad-soft hover:text-bad"}
      type="button"
      title="Удалить"
      onClick={() => onDelete(word)}
    >
      <Cross width={16} height={16} />
    </button>
  </div>
);

const EditRow = ({ word, edit }: { word: Word; edit: WordEditState }) => (
  <li className="col-span-full flex min-w-0 flex-wrap items-center gap-3 rounded-[16px] border border-accent p-3.5">
    <input
      className={INPUT}
      value={edit.en}
      onChange={(e) => edit.setEn(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          edit.commit(word);
        }
        if (e.key === "Escape") edit.cancel();
      }}
      autoFocus
    />
    <input
      className={INPUT}
      value={edit.ru}
      onChange={(e) => edit.setRu(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          edit.commit(word);
        }
        if (e.key === "Escape") edit.cancel();
      }}
    />
    <input
      className={INPUT}
      list="folder-list"
      value={edit.folder}
      onChange={(e) => edit.setFolder(e.target.value)}
      placeholder="Папка / тема"
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          edit.commit(word);
        }
        if (e.key === "Escape") edit.cancel();
      }}
    />
    <div className="flex gap-2">
      <button
        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-transparent bg-accent px-3.5 py-[7px] text-[13px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px"
        type="button"
        onClick={() => edit.commit(word)}
      >
        Сохранить
      </button>
      <button
        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px"
        type="button"
        onClick={edit.cancel}
      >
        Отмена
      </button>
    </div>
  </li>
);

export const WordsCollection = ({
  words,
  mode,
  selected,
  onToggle,
  onEdit,
  onDelete,
  edit,
  emptyText,
}: Props) => {
  if (words.length === 0) {
    return (
      <div className="flex flex-col items-center px-4 py-11 text-center">
        <CatFace
          className="box-content rounded-[28px] bg-accent-soft p-5 text-accent"
          width={56}
          height={56}
        />
        <p className="mt-3 max-w-[320px] text-[15px] text-muted">{emptyText}</p>
      </div>
    );
  }

  const ulClass =
    mode === "cards"
      ? "m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,310px),1fr))] gap-2.5 p-0"
      : "m-0 flex list-none flex-col gap-1.5 p-0";

  return (
    <ul className={ulClass}>
      {words.map((w) => {
        if (edit.id === w.id)
          return <EditRow key={w.id} word={w} edit={edit} />;

        if (mode === "list") {
          return (
            <li
              key={w.id}
              className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-[14px] border border-line px-3.5 py-3 transition hover:border-line-strong hover:bg-panel has-[:checked]:border-accent has-[:checked]:bg-accent-soft"
            >
              <input
                type="checkbox"
                className="size-4.5 shrink-0 cursor-pointer accent-accent"
                checked={selected.has(w.id)}
                onChange={() => onToggle(w.id)}
                aria-label={"Выбрать слово " + w.en}
              />
              <span className="min-w-0 flex-[1_1_170px] text-[15px] leading-snug font-bold [overflow-wrap:anywhere]">
                {w.en}
              </span>
              <span className="min-w-0 flex-[1_1_220px] text-sm text-muted [overflow-wrap:anywhere]">
                {w.ru}
              </span>
              {w.folder && (
                <span className={CHIP} title={"Папка: " + w.folder}>
                  {w.folder}
                </span>
              )}
              <Stats ok={w.ok} fail={w.fail} />
              <Actions word={w} onEdit={onEdit} onDelete={onDelete} />
            </li>
          );
        }

        return (
          <li
            key={w.id}
            className="flex min-w-0 flex-col items-start justify-between gap-2.5 rounded-[16px] border border-line p-3.5 transition hover:border-line-strong hover:bg-panel has-[:checked]:border-accent has-[:checked]:bg-accent-soft"
          >
            <div className="flex w-full items-start gap-3">
              <input
                type="checkbox"
                className="mt-1.5 size-4.5 shrink-0 cursor-pointer accent-accent"
                checked={selected.has(w.id)}
                onChange={() => onToggle(w.id)}
                aria-label={"Выбрать слово " + w.en}
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-[17px] leading-snug font-bold tracking-[-0.01em] [overflow-wrap:anywhere]">
                  {w.en}
                </span>
                <span className="text-sm text-muted [overflow-wrap:anywhere]">
                  {w.ru}
                </span>
                {w.folder && (
                  <span
                    className={CHIP + " mt-1.75 self-start"}
                    title={"Папка: " + w.folder}
                  >
                    {w.folder}
                  </span>
                )}
              </div>
            </div>
            <div className="flex w-full items-center justify-between gap-3">
              <Stats ok={w.ok} fail={w.fail} />
              <Actions word={w} onEdit={onEdit} onDelete={onDelete} />
            </div>
          </li>
        );
      })}
    </ul>
  );
};
