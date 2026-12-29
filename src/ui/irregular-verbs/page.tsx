import { Bow } from "../../assets";
import { useVerbsPage } from "../../hooks";
import { ImportPanel } from "./import-panel";
import { SelectionBar } from "./selection-bar";
import { VerbForm } from "./verb-form";
import { VerbList } from "./verb-list";

export const VerbsPage = () => {
  const {
    status,
    query,
    total,
    selection,
    visible,
    emptyText,
    removeOne,
    edit,
    onQueryChange,
  } = useVerbsPage();

  return (
    <section className="w-full">
      <VerbForm />

      {status && (
        <p
          className={
            "mb-4 rounded-[14px] px-4 py-3 text-sm font-medium " +
            (status.kind === "ok"
              ? "bg-ok-soft text-ok"
              : "bg-bad-soft text-bad")
          }
          role="status"
        >
          {status.text}
        </p>
      )}

      <ImportPanel />

      <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[19px] font-bold tracking-[-0.02em]">
          <div className="inline-flex items-center gap-[9px]">
            <Bow className="shrink-0 text-2xl text-accent" />
            <span>Неправильные глаголы ({total})</span>
          </div>

          <input
            className="min-h-[40px] min-w-0 flex-[1_1_200px] rounded-[12px] border border-line bg-panel px-3.5 py-2 text-sm text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Поиск по форме или переводу"
            aria-label="Поиск по форме или переводу"
          />
        </div>

        <SelectionBar
          count={visible.length}
          activeIds={selection.activeIds}
          allChecked={selection.allChecked}
          someChecked={selection.someChecked}
          toggleAll={selection.toggleAll}
          clear={selection.clear}
          remove={selection.remove}
        />

        <VerbList
          verbs={visible}
          selected={selection.selected}
          emptyText={emptyText}
          onToggle={selection.toggleOne}
          onDelete={removeOne}
          edit={edit}
        />
      </div>
    </section>
  );
};
