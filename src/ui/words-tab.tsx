import { type ChangeEvent, type FormEvent, useMemo } from "react";
import { DELIMITERS } from "../lib";
import { WORDS_TEXT } from "../constants";
import { useWordsTab } from "../hooks";
import { WordsCollection, type WordEditState } from "./words-collection";
import { Bow } from "../assets";

export const WordsTab = () => {
  const t = useWordsTab();
  const { view, selection, editing, form, files, status } = t;

  const visibleIds = useMemo(
    () => new Set(view.visible.map((w) => w.id)),
    [view.visible],
  );

  const activeSelected = useMemo(
    () => Array.from(selection.selected).filter((id) => visibleIds.has(id)),
    [selection.selected, visibleIds],
  );

  const allChecked =
    view.visible.length > 0 && activeSelected.length === view.visible.length;
  const someChecked =
    activeSelected.length > 0 && activeSelected.length < view.visible.length;

  /* useWordEditing отдаёт editingId + draft + setField;
     WordsCollection ждёт плоские поля — сводим их здесь один раз */
  const edit = useMemo<WordEditState>(
    () => ({
      id: editing.editingId,
      en: editing.draft.en,
      ru: editing.draft.ru,
      folder: editing.draft.folder ?? "",
      setEn: (v) => editing.setField("en", v),
      setRu: (v) => editing.setField("ru", v),
      setFolder: (v) => editing.setField("folder", v),
      commit: (w) => editing.commit(w.id),
      cancel: editing.cancel,
    }),
    [
      editing.editingId,
      editing.draft,
      editing.setField,
      editing.commit,
      editing.cancel,
    ],
  );

  return (
    <section className="w-full">
      <datalist id="folder-list">
        {view.folderTiles.map((f) => (
          <option key={f.name} value={f.name} />
        ))}
      </datalist>

      {/* ---------- добавление слова ---------- */}
      <form
        className="mb-4 flex flex-wrap items-center gap-2.5 rounded-[22px] border border-line bg-card p-4.5 shadow-card desk:p-6"
        onSubmit={(e: FormEvent<HTMLFormElement>) => form.onSubmit(e)}
        autoComplete="off"
      >
        <input
          className="min-h-11.5 min-w-0 flex-[1_1_180px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full"
          value={form.en}
          onChange={(e) => form.setEn(e.target.value)}
          placeholder="Английское слово"
          autoComplete="off"
        />
        <input
          className="min-h-11.5 min-w-0 flex-[1_1_180px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full"
          value={form.ru}
          onChange={(e) => form.setRu(e.target.value)}
          placeholder="Перевод"
          autoComplete="off"
        />
        <input
          className="min-h-11.5 min-w-0 flex-[1_1_180px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full"
          list="folder-list"
          value={form.folder}
          onChange={(e) => form.setFolder(e.target.value)}
          placeholder="Папка / тема (необязательно)"
        />
        <button
          className="inline-flex min-h-11.5 flex-none cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45 max-[520px]:flex-1 max-[520px]:basis-full"
          type="submit"
        >
          Добавить
        </button>
      </form>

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

      {/* ---------- загрузка из файла ---------- */}
      <details className="group mb-4 rounded-[22px] border border-line bg-card shadow-card">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-[22px] p-4.5 after:h-[9px] after:w-[9px] after:shrink-0 after:rotate-45 after:border-r-2 after:border-b-2 after:border-muted after:transition-transform after:content-[''] group-open:after:rotate-[225deg] desk:px-6 desk:py-5 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="block font-bold">Загрузить список из файла</span>
            <span className="block text-[13px] text-muted">
              Добавьте сразу много слов из .txt или .rtf
            </span>
          </span>
        </summary>

        <div className="px-4.5 pb-4.5 desk:px-6 desk:pb-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex min-h-11.5 flex-none cursor-pointer items-center justify-center rounded-[14px] border border-line bg-transparent px-5 py-2.5 text-[15px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px max-[520px]:flex-1 max-[520px]:basis-full">
              Выбрать файл
              <input
                type="file"
                accept=".txt,.rtf,.text,text/plain,application/rtf,text/rtf"
                hidden
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  void files.pickFile(e)
                }
              />
            </label>

            <select
              className="min-h-11.5 min-w-0 cursor-pointer appearance-none rounded-[14px] border border-line bg-panel bg-no-repeat px-3.5 py-2.5 pr-10 text-base text-ink outline-none transition [background-image:linear-gradient(45deg,transparent_50%,var(--muted)_50%),linear-gradient(135deg,var(--muted)_50%,transparent_50%)] [background-position:calc(100%_-_21px)_50%,calc(100%_-_16px)_50%] [background-size:5px_5px] hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:flex-1 max-[520px]:basis-full"
              value={files.delim}
              onChange={files.onDelimChange}
              aria-label="Разделитель"
            >
              {DELIMITERS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>

            <input
              className="min-h-11.5 min-w-0 flex-[1_1_180px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full"
              list="folder-list"
              value={files.importFolder}
              onChange={(e) => files.setImportFolder(e.target.value)}
              placeholder="Папка для загружаемых слов"
            />
          </div>

          <p className="mt-3 text-[13px] text-muted">
            Одна строка — одна пара:{" "}
            <code className="rounded-md bg-panel px-1.5 py-0.5 font-mono text-xs">
              apple — яблоко
            </code>
            ,{" "}
            <code className="rounded-md bg-panel px-1.5 py-0.5 font-mono text-xs">
              apple;яблоко
            </code>
            ,{" "}
            <code className="rounded-md bg-panel px-1.5 py-0.5 font-mono text-xs">
              apple=яблоко
            </code>{" "}
            или через табуляцию. Нумерация в начале строки отбрасывается, пустые
            строки и строки без разделителя пропускаются, дубликаты не
            добавляются. Кодировка .txt: UTF-8 или Windows-1251.
          </p>
        </div>
      </details>

      {/* ---------- список слов ---------- */}
      <div className="mb-4 rounded-[22px] border border-line bg-card p-4.5 shadow-card desk:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[19px] font-bold tracking-[-0.02em]">
          <div className="inline-flex items-center gap-2.25">
            <Bow className="shrink-0 text-accent text-2xl" />
            <span>Слова ({t.words.length})</span>
          </div>
          <div className="flex gap-2">
            <button
              className="inline-flex min-h-9.5 cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px"
              type="button"
              onClick={() => files.exportJson()}
            >
              Экспорт
            </button>
            <label className="inline-flex min-h-9.5 cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px">
              Импорт
              <input
                type="file"
                accept=".json,application/json"
                hidden
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  files.importJson(e)
                }
              />
            </label>
          </div>
        </div>

        {/* ---------- крошки + поиск + режим показа ---------- */}
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <input
            className="min-h-10 min-w-0 flex-[1_1_160px] rounded-xl border border-line bg-panel px-3.5 py-2 text-sm text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
            value={view.query}
            onChange={(e) => view.onQueryChange(e.target.value)}
            placeholder={WORDS_TEXT.searchPlaceholder}
            aria-label={WORDS_TEXT.searchPlaceholder}
          />

          <div
            className="inline-flex gap-1 rounded-xl bg-panel p-1"
            role="group"
            aria-label={WORDS_TEXT.viewModeLabel}
          >
            {view.modes.map((m) => (
              <button
                key={m.id}
                className={
                  "min-h-8.5 cursor-pointer rounded-lg px-3 text-[13px] font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent " +
                  (view.viewMode === m.id
                    ? "bg-card text-accent shadow-sm"
                    : "bg-transparent text-muted hover:text-ink")
                }
                type="button"
                title={m.title}
                aria-pressed={view.viewMode === m.id}
                onClick={() => view.setViewMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* ---------- панель массового удаления ---------- */}
        {view.visible.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-panel py-2.5 pr-2.5 pl-3.5">
            <label className="mr-auto inline-flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold select-none">
              <input
                type="checkbox"
                className="size-[18px] shrink-0 cursor-pointer accent-accent"
                checked={allChecked}
                ref={(el) => {
                  if (el) el.indeterminate = someChecked;
                }}
                onChange={selection.toggleAll}
              />
              <span>Выбрать все</span>
            </label>

            <button
              className="inline-flex min-h-9.5 cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              disabled={activeSelected.length === 0}
              onClick={selection.clear}
            >
              Снять выделение
            </button>

            <button
              className="inline-flex min-h-9.5 cursor-pointer items-center justify-center rounded-xl border border-transparent bg-danger px-3.5 py-[7px] text-[13px] font-semibold text-danger-contrast transition hover:bg-danger-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              disabled={activeSelected.length === 0}
              onClick={() => {
                if (
                  !confirm(
                    "Удалить выбранные слова: " + activeSelected.length + "?",
                  )
                )
                  return;
                selection.remove(activeSelected);
              }}
            >
              Удалить выбранные
              {activeSelected.length ? " (" + activeSelected.length + ")" : ""}
            </button>
          </div>
        )}

        <WordsCollection
          words={view.visible}
          mode={view.viewMode}
          selected={selection.selected}
          onToggle={selection.toggleOne}
          onEdit={editing.start}
          onDelete={(w) => {
            if (confirm("Удалить «" + w.en + "»?")) selection.remove([w.id]);
          }}
          edit={edit}
          emptyText={t.emptyText}
        />
      </div>
    </section>
  );
};
