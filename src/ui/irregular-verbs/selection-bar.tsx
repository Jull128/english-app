type Props = {
  count: number;
  activeIds: string[];
  allChecked: boolean;
  someChecked: boolean;
  toggleAll: () => void;
  clear: () => void;
  remove: (ids: string[]) => void;
};

export const SelectionBar = ({
  count,
  activeIds,
  allChecked,
  someChecked,
  toggleAll,
  clear,
  remove,
}: Props) => {
  if (count === 0) return null;

  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 rounded-[16px] bg-panel py-2.5 pr-2.5 pl-3.5">
      <label className="mr-auto inline-flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold select-none">
        <input
          type="checkbox"
          className="size-[18px] shrink-0 cursor-pointer accent-accent"
          checked={allChecked}
          ref={(el) => {
            if (el) el.indeterminate = someChecked;
          }}
          onChange={toggleAll}
        />
        <span>Выбрать все</span>
      </label>

      <button
        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-card focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
        type="button"
        disabled={activeIds.length === 0}
        onClick={clear}
      >
        Снять выделение
      </button>

      <button
        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-transparent bg-danger px-3.5 py-[7px] text-[13px] font-semibold text-danger-contrast transition hover:bg-danger-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
        type="button"
        disabled={activeIds.length === 0}
        onClick={() => {
          if (!confirm("Удалить выбранные глаголы: " + activeIds.length + "?"))
            return;
          remove(activeIds);
        }}
      >
        Удалить выбранные
        {activeIds.length ? " (" + activeIds.length + ")" : ""}
      </button>
    </div>
  );
};
