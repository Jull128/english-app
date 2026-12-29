import { Cross, Pencil } from "../../assets";
import type { IrregularVerb } from "../../types";
import type { VerbEditState } from "../../hooks";

type Props = {
  verb: IrregularVerb;
  selected: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  edit: VerbEditState;
};

const CELL =
  "min-h-[42px] min-w-0 flex-[1_1_140px] rounded-[12px] border border-line bg-panel px-3 py-2 text-[15px] text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft";

const ICON_BTN =
  "inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

const FORM_TAG =
  "min-w-0 flex-[1_1_120px] text-[15px] leading-snug font-bold [overflow-wrap:anywhere]";

export const VerbRow = ({
  verb,
  selected,
  onToggle,
  onDelete,
  edit,
}: Props) => {
  if (edit.id === verb.id) {
    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) =>
      edit.onKeyDown(e, verb.id);

    return (
      <li className="flex min-w-0 flex-wrap items-center gap-2.5 rounded-[16px] border border-accent p-3.5">
        <input
          className={CELL}
          value={edit.draft.base}
          onChange={(e) => edit.setField("base", e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="V1"
          aria-label="Первая форма"
          autoFocus
        />
        <input
          className={CELL}
          value={edit.draft.past}
          onChange={(e) => edit.setField("past", e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="V2"
          aria-label="Вторая форма"
        />
        <input
          className={CELL}
          value={edit.draft.participle}
          onChange={(e) => edit.setField("participle", e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="V3"
          aria-label="Третья форма"
        />
        <input
          className={CELL}
          value={edit.draft.ru}
          onChange={(e) => edit.setField("ru", e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Перевод"
          aria-label="Перевод"
        />

        <div className="flex gap-2">
          <button
            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-transparent bg-accent px-3.5 py-[7px] text-[13px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px"
            type="button"
            onClick={() => edit.commit(verb.id)}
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
  }

  return (
    <li
      className={
        "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-[14px] border px-3.5 py-3 transition " +
        (selected
          ? "border-accent bg-accent-soft"
          : "border-line hover:border-line-strong hover:bg-panel")
      }
    >
      <input
        type="checkbox"
        className="size-4.5 shrink-0 cursor-pointer accent-accent"
        checked={selected}
        onChange={() => onToggle(verb.id)}
        aria-label={"Выбрать глагол " + verb.base}
      />

      <span className={FORM_TAG}>{verb.base}</span>
      <span className={FORM_TAG + " text-muted"}>{verb.past}</span>
      <span className={FORM_TAG + " text-muted"}>{verb.participle}</span>
      <span className="min-w-0 flex-[1_1_200px] text-sm text-muted [overflow-wrap:anywhere]">
        {verb.ru}
      </span>

      <div className="flex shrink-0 gap-0.5">
        <button
          className={ICON_BTN + " hover:bg-accent-soft hover:text-accent"}
          type="button"
          title="Редактировать"
          aria-label={"Редактировать " + verb.base}
          onClick={() => edit.start(verb)}
        >
          <Pencil width={16} height={16} />
        </button>
        <button
          className={ICON_BTN + " hover:bg-bad-soft hover:text-bad"}
          type="button"
          title="Удалить"
          aria-label={"Удалить " + verb.base}
          onClick={() => {
            if (confirm("Удалить «" + verb.base + "»?")) onDelete(verb.id);
          }}
        >
          <Cross width={16} height={16} />
        </button>
      </div>
    </li>
  );
};
