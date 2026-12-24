import { FOLDER_TEXT } from "../constants";
import { useFolderView } from "../hooks";
import { Bow, CatFace, Cross, Pencil } from "../assets";

type Props = {
  /** переключить вкладку на «Слова»; папка уже запрошена через folderNav */
  onOpenWords?: () => void;
};

const BTN =
  "inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border px-3.5 py-[7px] text-[13px] font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px";

const BTN_GHOST =
  BTN +
  " border-line bg-transparent text-ink hover:border-line-strong hover:bg-panel";

const BTN_PRIMARY =
  BTN +
  " border-transparent bg-accent text-accent-contrast hover:bg-accent-hover";

const ICON_BTN =
  "inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

export const FoldersTab = ({ onOpenWords }: Props) => {
  const v = useFolderView({ onOpenWords });

  /* ================= внутри папки ================= */
  if (v.openedFolder) {
    const name = v.openedFolder;

    return (
      <section className="w-full">
        <div className="rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            <button className={BTN_GHOST} type="button" onClick={v.leaveFolder}>
              ← {FOLDER_TEXT.backToList}
            </button>

            <span className="mr-auto flex min-w-0 items-center gap-2.25 text-[19px] font-bold tracking-[-0.02em]">
              <span className="truncate">{name}</span>
              <span className="text-sm font-medium text-muted tabular-nums">
                · {v.folderTotal}
              </span>
            </span>
          </div>

          <input
            className="mb-3 min-h-[46px] w-full rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
            value={v.folderQuery}
            onChange={(e) => v.setFolderQuery(e.target.value)}
            placeholder={FOLDER_TEXT.folderSearchPlaceholder}
            aria-label={FOLDER_TEXT.folderSearchPlaceholder}
          />

          {v.folderWords.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-11 text-center">
              <CatFace
                className="box-content rounded-[28px] bg-accent-soft p-5 text-accent"
                width={56}
                height={56}
              />
              <p className="mt-3 max-w-[320px] text-[15px] text-muted">
                {v.folderTotal === 0
                  ? FOLDER_TEXT.folderEmpty
                  : FOLDER_TEXT.folderNoMatch}
              </p>
            </div>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
              {v.folderWords.map((w) => (
                <li
                  key={w.id}
                  className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 rounded-[14px] border border-line px-3.5 py-3 transition hover:border-line-strong hover:bg-panel"
                >
                  <span className="min-w-0 flex-[1_1_170px] text-[15px] leading-snug font-bold [overflow-wrap:anywhere]">
                    {w.en}
                  </span>
                  <span className="min-w-0 flex-[1_1_220px] text-sm text-muted [overflow-wrap:anywhere]">
                    {w.ru}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    );
  }

  /* ================= корень: создание + список ================= */
  return (
    <section className="w-full">
      <form
        className="mb-4 flex flex-wrap items-center gap-2.5 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6"
        onSubmit={v.onCreate}
        autoComplete="off"
      >
        <input
          className="min-h-11.5 min-w-0 flex-[1_1_220px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full"
          value={v.newName}
          onChange={(e) => v.setNewName(e.target.value)}
          placeholder={FOLDER_TEXT.createPlaceholder}
          autoComplete="off"
        />
        <button
          className="inline-flex min-h-11.5 flex-none cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px max-[520px]:flex-1 max-[520px]:basis-full"
          type="submit"
        >
          {FOLDER_TEXT.createSubmit}
        </button>
      </form>

      {v.status && (
        <p
          className={
            "mb-4 rounded-[14px] px-4 py-3 text-sm font-medium " +
            (v.status.kind === "ok"
              ? "bg-ok-soft text-ok"
              : "bg-bad-soft text-bad")
          }
          role="status"
        >
          {v.status.text}
        </p>
      )}

      <div className="mb-4 rounded-[22px] border border-line bg-card p-4.5 shadow-card desk:p-6">
        <div className="mb-4 inline-flex items-center gap-2.25 text-[19px] font-bold tracking-[-0.02em]">
          <Bow className="shrink-0 text-2xl text-accent" />
          <span>{FOLDER_TEXT.title}</span>
        </div>

        {v.isEmpty ? (
          <div className="flex flex-col items-center px-4 py-11 text-center">
            <CatFace
              className="box-content rounded-[28px] bg-accent-soft p-5 text-accent"
              width={56}
              height={56}
            />
            <p className="mt-3 max-w-[320px] text-[15px] text-muted">
              {FOLDER_TEXT.empty}
            </p>
          </div>
        ) : (
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,310px),1fr))] gap-2.5 p-0">
            {v.list.map((name) => (
              <li
                key={name}
                className="flex min-w-0 flex-col gap-2.5 rounded-[16px] border border-line p-3.5 transition hover:border-line-strong hover:bg-panel"
              >
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <div className="min-w-0">
                    <button
                      className="cursor-pointer bg-transparent p-0 text-left text-[17px] leading-snug font-bold tracking-[-0.01em] [overflow-wrap:anywhere] hover:text-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      type="button"
                      onClick={() => v.enterFolder(name)}
                    >
                      {name}
                    </button>
                    <div className="text-[13px] text-muted">
                      {FOLDER_TEXT.wordCount(v.wordCount(name))}
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-0.5">
                    <button
                      className={
                        ICON_BTN + " hover:bg-accent-soft hover:text-accent"
                      }
                      type="button"
                      title={FOLDER_TEXT.renameTitle}
                      aria-label={FOLDER_TEXT.renameTitle + ": " + name}
                      onClick={() => v.onRename(name)}
                    >
                      <Pencil width={16} height={16} />
                    </button>
                    <button
                      className={ICON_BTN + " hover:bg-bad-soft hover:text-bad"}
                      type="button"
                      title={FOLDER_TEXT.deleteTitle}
                      aria-label={FOLDER_TEXT.deleteTitle + ": " + name}
                      onClick={() => v.onDelete(name)}
                    >
                      <Cross width={16} height={16} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    className={BTN_PRIMARY + " flex-1"}
                    type="button"
                    onClick={() => v.enterFolder(name)}
                  >
                    {FOLDER_TEXT.viewWords}
                  </button>
                  <button
                    className={BTN_GHOST + " flex-1"}
                    type="button"
                    onClick={() => v.openAssign(name)}
                  >
                    {FOLDER_TEXT.addWordsTitle}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ---------- панель назначения слов ---------- */}
      {v.isAssignOpen && v.assignFolder && (
        <div className="rounded-[22px] border border-accent bg-card p-[18px] shadow-card desk:p-6">
          <div className="mb-3 text-[17px] font-bold">
            {FOLDER_TEXT.assignTitle}: {v.assignFolder}
          </div>

          <input
            className="mb-3 min-h-[46px] w-full rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
            value={v.query}
            onChange={(e) => v.setQuery(e.target.value)}
            placeholder={FOLDER_TEXT.assignSearchPlaceholder}
          />

          {v.visibleWords.length > 0 ? (
            <>
              <div className="mb-3 flex flex-wrap items-center gap-2 rounded-[16px] bg-panel py-2.5 pr-2.5 pl-3.5">
                <label className="mr-auto inline-flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold select-none">
                  <input
                    type="checkbox"
                    className="size-[18px] shrink-0 cursor-pointer accent-accent"
                    checked={v.allChecked}
                    ref={(el) => {
                      if (el) el.indeterminate = v.someChecked;
                    }}
                    onChange={v.toggleAll}
                  />
                  <span>{FOLDER_TEXT.assignSelectAll}</span>
                </label>

                <button
                  className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-card focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  type="button"
                  disabled={v.activeChecked.length === 0}
                  onClick={v.clearChecked}
                >
                  {FOLDER_TEXT.assignClear}
                </button>
              </div>

              <ul className="m-0 mb-4 grid max-h-[420px] list-none grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-2 overflow-y-auto p-0">
                {v.visibleWords.map((w) => (
                  <li
                    key={w.id}
                    className="flex min-w-0 items-start gap-2.5 rounded-[14px] border border-line p-2.5 has-[:checked]:border-accent has-[:checked]:bg-accent-soft"
                  >
                    <input
                      type="checkbox"
                      className="mt-1 size-4.5 shrink-0 cursor-pointer accent-accent"
                      checked={v.checked.has(w.id)}
                      onChange={() => v.toggle(w.id)}
                      aria-label={"Выбрать слово " + w.en}
                    />
                    <div className="flex min-w-0 flex-col">
                      <span className="text-[15px] font-bold [overflow-wrap:anywhere]">
                        {w.en}
                      </span>
                      <span className="text-[13px] text-muted [overflow-wrap:anywhere]">
                        {w.ru}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mb-4 py-6 text-center text-[15px] text-muted">
              {FOLDER_TEXT.assignEmpty}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-[13px] text-muted">
              {FOLDER_TEXT.assignSelected(v.activeChecked.length)}
            </span>

            <div className="flex gap-2">
              <button
                className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-transparent bg-accent px-3.5 py-[7px] text-[13px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px"
                type="button"
                onClick={v.saveAssign}
              >
                {FOLDER_TEXT.assignSave}
              </button>
              <button
                className={BTN_GHOST}
                type="button"
                onClick={v.closeAssign}
              >
                {FOLDER_TEXT.assignCancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
