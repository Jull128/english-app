import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useStore } from "../store";
import { folderCounts, folderNames, NO_FOLDER } from "../lib/words";
import type { Word } from "../lib/words";
import { DELIMITERS, parseListText } from "../lib/importList";
import { decodeFile } from "../lib/rtf";
import { Bow, CatFace, Cross, Pencil } from "../assets";

type Status = { kind: "ok" | "bad"; text: string } | null;

export const WordsTab = () => {
  const {
    words,
    folders,
    addWord,
    addPairs,
    updateWord,
    deleteWord,
    deleteWords,
    mergeFromImport,
  } = useStore();

  const [en, setEn] = useState("");
  const [ru, setRu] = useState("");
  const [folder, setFolder] = useState("");

  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<Set<string>>(() => new Set());

  const [delim, setDelim] = useState("auto");
  const [importFolder, setImportFolder] = useState("");
  const [status, setStatus] = useState<Status>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEn, setEditEn] = useState("");
  const [editRu, setEditRu] = useState("");
  const [editFolder, setEditFolder] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);
  const jsonRef = useRef<HTMLInputElement>(null);

  const names = useMemo(() => folderNames(folders, words), [folders, words]);
  const counts = useMemo(() => folderCounts(words), [words]);
  const noFolderCount = useMemo(
    () => words.filter((w) => !w.folder).length,
    [words],
  );

  const visible = useMemo(() => {
    if (!filter) return words;
    if (filter === NO_FOLDER) return words.filter((w) => !w.folder);
    return words.filter((w) => w.folder === filter);
  }, [words, filter]);

  const visibleIds = useMemo(
    () => new Set(visible.map((w) => w.id)),
    [visible],
  );

  const activeSelected = useMemo(
    () => Array.from(selected).filter((id) => visibleIds.has(id)),
    [selected, visibleIds],
  );

  const allChecked =
    visible.length > 0 && activeSelected.length === visible.length;
  const someChecked =
    activeSelected.length > 0 && activeSelected.length < visible.length;

  /* ---------- добавление ---------- */
  const onAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!en.trim() || !ru.trim()) return;

    const added = addWord(en, ru, folder);
    setStatus(added ? null : { kind: "bad", text: "Такая пара уже есть." });
    setEn("");
    setRu("");
  };

  /* ---------- загрузка из файла ---------- */
  const onPickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;

    try {
      const buf = await file.arrayBuffer();
      const { text, format } = decodeFile(new Uint8Array(buf), file.name);
      const parsed = parseListText(text, delim);

      if (parsed.pairs.length === 0) {
        setStatus({
          kind: "bad",
          text:
            "Не найдено ни одной пары. Формат: " +
            format +
            ", разделитель: " +
            parsed.label +
            ".",
        });
        return;
      }

      const { added, dupes } = addPairs(parsed.pairs, importFolder);

      setStatus({
        kind: "ok",
        text:
          "Добавлено: " +
          added +
          ", дубликатов: " +
          dupes +
          ", пропущено строк: " +
          parsed.skipped +
          " · формат: " +
          format +
          " · разделитель: " +
          parsed.label,
      });
    } catch {
      setStatus({ kind: "bad", text: "Не удалось прочитать файл." });
    }
  };

  /* ---------- экспорт / импорт JSON ---------- */
  const onExport = () => {
    const blob = new Blob([JSON.stringify(words, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "english-words.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const onImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (jsonRef.current) jsonRef.current.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data: unknown = JSON.parse(String(reader.result));
        if (!Array.isArray(data)) throw new Error("bad");
        alert("Импортировано слов: " + mergeFromImport(data));
      } catch {
        alert(
          "Не удалось прочитать файл. Нужен JSON, полученный через «Экспорт».",
        );
      }
    };
    reader.readAsText(file);
  };

  /* ---------- выделение ---------- */
  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allChecked) visible.forEach((w) => next.delete(w.id));
      else visible.forEach((w) => next.add(w.id));
      return next;
    });
  };

  const onDeleteSelected = () => {
    if (!activeSelected.length) return;
    if (!confirm("Удалить выбранные слова: " + activeSelected.length + "?"))
      return;
    deleteWords(activeSelected);
    setSelected(new Set());
  };

  /* ---------- редактирование ---------- */
  const startEdit = (w: Word) => {
    setEditingId(w.id);
    setEditEn(w.en);
    setEditRu(w.ru);
    setEditFolder(w.folder);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditEn("");
    setEditRu("");
    setEditFolder("");
  };

  const commitEdit = (w: Word) => {
    const nextEn = editEn.trim();
    const nextRu = editRu.trim();
    if (!nextEn || !nextRu) {
      cancelEdit();
      return;
    }
    updateWord(w.id, { en: nextEn, ru: nextRu, folder: editFolder });
    cancelEdit();
  };

  const onRowKey = (e: KeyboardEvent<HTMLInputElement>, w: Word) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitEdit(w);
    }
    if (e.key === "Escape") cancelEdit();
  };

  const emptyText =
    words.length === 0
      ? "Пока пусто. Добавьте первое слово в форме выше."
      : "В этой папке пока нет слов.";

  return (
    <section className="w-full">
      <datalist id="folder-list">
        {names.map((f) => (
          <option key={f} value={f} />
        ))}
      </datalist>

      {/* ---------- добавление слова ---------- */}
      <form
        className="mb-4 flex flex-wrap items-center gap-2.5 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6"
        onSubmit={onAdd}
        autoComplete="off"
      >
        <input
          className="min-h-[46px] min-w-0 flex-[1_1_180px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full"
          value={en}
          onChange={(e) => setEn(e.target.value)}
          placeholder="Английское слово"
          autoComplete="off"
        />
        <input
          className="min-h-[46px] min-w-0 flex-[1_1_180px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full"
          value={ru}
          onChange={(e) => setRu(e.target.value)}
          placeholder="Перевод"
          autoComplete="off"
        />
        <input
          className="min-h-[46px] min-w-0 flex-[1_1_180px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full"
          list="folder-list"
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          placeholder="Папка / тема (необязательно)"
        />
        <button
          className="inline-flex min-h-[46px] flex-none cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45 max-[520px]:flex-1 max-[520px]:basis-full"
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
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-[22px] p-[18px] after:h-[9px] after:w-[9px] after:shrink-0 after:rotate-45 after:border-r-2 after:border-b-2 after:border-muted after:transition-transform after:content-[''] group-open:after:rotate-[225deg] desk:px-6 desk:py-5 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="block font-bold">Загрузить список из файла</span>
            <span className="block text-[13px] text-muted">
              Добавьте сразу много слов из .txt или .rtf
            </span>
          </span>
        </summary>

        <div className="px-[18px] pb-[18px] desk:px-6 desk:pb-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex min-h-[46px] flex-none cursor-pointer items-center justify-center rounded-[14px] border border-line bg-transparent px-5 py-2.5 text-[15px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45 max-[520px]:flex-1 max-[520px]:basis-full">
              Выбрать файл
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.rtf,.text,text/plain,application/rtf,text/rtf"
                hidden
                onChange={(e) => void onPickFile(e)}
              />
            </label>

            <select
              className="min-h-[46px] min-w-0 cursor-pointer appearance-none rounded-[14px] border border-line bg-panel bg-no-repeat px-3.5 py-2.5 pr-10 text-base text-ink outline-none transition [background-image:linear-gradient(45deg,transparent_50%,var(--muted)_50%),linear-gradient(135deg,var(--muted)_50%,transparent_50%)] [background-position:calc(100%_-_21px)_50%,calc(100%_-_16px)_50%] [background-size:5px_5px] hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:flex-1 max-[520px]:basis-full"
              value={delim}
              onChange={(e) => setDelim(e.target.value)}
              aria-label="Разделитель"
            >
              {DELIMITERS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>

            <input
              className="min-h-[46px] min-w-0 flex-[1_1_180px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full"
              list="folder-list"
              value={importFolder}
              onChange={(e) => setImportFolder(e.target.value)}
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
      <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[19px] font-bold tracking-[-0.02em]">
          <div className="inline-flex items-center gap-[9px]">
            <Bow className="shrink-0 text-accent text-2xl" />
            <span>Слова ({words.length})</span>
          </div>
          <div className="flex gap-2">
            <button
              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              onClick={onExport}
            >
              Экспорт
            </button>
            <label className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45">
              Импорт
              <input
                ref={jsonRef}
                type="file"
                accept=".json,application/json"
                hidden
                onChange={onImportJson}
              />
            </label>
          </div>
        </div>

        <div className="mb-3">
          <select
            className="min-h-[46px] w-full min-w-0 cursor-pointer appearance-none rounded-[14px] border border-line bg-panel bg-no-repeat px-3.5 py-2.5 pr-10 text-base text-ink outline-none transition [background-image:linear-gradient(45deg,transparent_50%,var(--muted)_50%),linear-gradient(135deg,var(--muted)_50%,transparent_50%)] [background-position:calc(100%_-_21px)_50%,calc(100%_-_16px)_50%] [background-size:5px_5px] hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setSelected(new Set());
            }}
            aria-label="Показать слова из папки"
          >
            <option value="">Все папки ({words.length})</option>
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

        {visible.length > 0 && (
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
              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              disabled={activeSelected.length === 0}
              onClick={() => setSelected(new Set())}
            >
              Снять выделение
            </button>

            <button
              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-transparent bg-danger px-3.5 py-[7px] text-[13px] font-semibold text-danger-contrast transition hover:bg-danger-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              disabled={activeSelected.length === 0}
              onClick={onDeleteSelected}
            >
              Удалить выбранные
              {activeSelected.length ? " (" + activeSelected.length + ")" : ""}
            </button>
          </div>
        )}

        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,310px),1fr))] gap-2.5 p-0">
          {visible.map((w) => {
            if (editingId === w.id) {
              return (
                <li
                  key={w.id}
                  className="col-span-full flex min-w-0 flex-wrap items-center gap-3 rounded-[16px] border border-accent p-3.5 transition"
                >
                  <input
                    className="min-h-[46px] min-w-0 flex-[1_1_160px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
                    value={editEn}
                    onChange={(e) => setEditEn(e.target.value)}
                    onKeyDown={(e) => onRowKey(e, w)}
                    autoFocus
                  />
                  <input
                    className="min-h-[46px] min-w-0 flex-[1_1_160px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
                    value={editRu}
                    onChange={(e) => setEditRu(e.target.value)}
                    onKeyDown={(e) => onRowKey(e, w)}
                  />
                  <input
                    className="min-h-[46px] min-w-0 flex-[1_1_160px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
                    list="folder-list"
                    value={editFolder}
                    onChange={(e) => setEditFolder(e.target.value)}
                    onKeyDown={(e) => onRowKey(e, w)}
                    placeholder="Папка / тема"
                  />
                  <div className="flex gap-2">
                    <button
                      className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-transparent bg-accent px-3.5 py-[7px] text-[13px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
                      type="button"
                      onClick={() => commitEdit(w)}
                    >
                      Сохранить
                    </button>
                    <button
                      className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
                      type="button"
                      onClick={cancelEdit}
                    >
                      Отмена
                    </button>
                  </div>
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
                    onChange={() => toggleOne(w.id)}
                    aria-label={"Выбрать слово " + w.en}
                    title="Выбрать для удаления"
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
                        className="mt-1.75 max-w-full self-start overflow-hidden rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent text-ellipsis whitespace-nowrap"
                        title={"Папка: " + w.folder}
                      >
                        {w.folder}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex w-full items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={
                        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-bold tabular-nums " +
                        (w.ok > 0
                          ? "bg-ok-soft text-ok"
                          : "bg-panel text-muted opacity-60")
                      }
                      title="Правильных ответов"
                    >
                      <span aria-hidden="true">✓</span>
                      {w.ok}
                    </span>

                    <span
                      className={
                        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-bold tabular-nums " +
                        (w.fail > 0
                          ? "bg-bad-soft text-bad"
                          : "bg-panel text-muted opacity-60")
                      }
                      title="Ошибочных ответов"
                    >
                      <span aria-hidden="true">✗</span>
                      {w.fail}
                    </span>
                  </div>

                  <div className="flex shrink-0 gap-0.5">
                    <button
                      className="inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition hover:bg-accent-soft hover:text-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      type="button"
                      title="Редактировать"
                      onClick={() => startEdit(w)}
                    >
                      <Pencil width={16} height={16} />
                    </button>
                    <button
                      className="inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition hover:bg-bad-soft hover:text-bad focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      type="button"
                      title="Удалить"
                      onClick={() => {
                        if (confirm("Удалить «" + w.en + "»?"))
                          deleteWord(w.id);
                      }}
                    >
                      <Cross width={16} height={16} />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {visible.length === 0 && (
          <div className="flex flex-col items-center px-4 py-11 text-center">
            <CatFace
              className="box-content rounded-[28px] bg-accent-soft p-5 text-accent"
              width={56}
              height={56}
            />
            <p className="mt-3 max-w-[320px] text-[15px] text-muted">
              {emptyText}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
