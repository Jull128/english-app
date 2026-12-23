import { useMemo, useState, type FormEvent } from "react";
import { useStore } from "../store";
import { cleanFolder, folderCounts, folderNames } from "../lib/words";
import type { Word } from "../lib/words";
import { CatFace, Cross, Heart, Pencil, Sparkle } from "../assets";

type Status = { kind: "ok" | "bad"; text: string } | null;
type FolderView = "cards" | "table";

const VIEW_KEY = "english-trainer.folders-view.v1";

const loadView = (): FolderView => {
  try {
    return localStorage.getItem(VIEW_KEY) === "table" ? "table" : "cards";
  } catch {
    return "cards";
  }
};

export const FoldersTab = () => {
  const {
    words,
    folders,
    ensureFolder,
    renameFolder,
    deleteFolder,
    assignToFolder,
    updateWord,
    deleteWord,
  } = useStore();

  const [newName, setNewName] = useState("");
  const [status, setStatus] = useState<Status>(null);

  const [assignFolder, setAssignFolder] = useState<string | null>(null);
  const [assignChecked, setAssignChecked] = useState<Set<string>>(
    () => new Set(),
  );
  const [search, setSearch] = useState("");

  const [openFolder, setOpenFolder] = useState<string | null>(null);
  const [openSearch, setOpenSearch] = useState("");
  const [view, setView] = useState<FolderView>(loadView);

  const changeView = (next: FolderView) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* приватный режим — просто не запоминаем */
    }
  };

  const names = useMemo(() => folderNames(folders, words), [folders, words]);
  const counts = useMemo(() => folderCounts(words), [words]);

  const assignVisible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return words;
    return words.filter(
      (w) => w.en.toLowerCase().includes(q) || w.ru.toLowerCase().includes(q),
    );
  }, [words, search]);

  const visibleChecked = useMemo(
    () => assignVisible.filter((w) => assignChecked.has(w.id)).length,
    [assignVisible, assignChecked],
  );

  const allChecked =
    assignVisible.length > 0 && visibleChecked === assignVisible.length;
  const someChecked =
    visibleChecked > 0 && visibleChecked < assignVisible.length;

  /* папка, открытая для просмотра; null — если её удалили или переименовали */
  const opened = openFolder && names.includes(openFolder) ? openFolder : null;

  const openedWords = useMemo(
    () => (opened ? words.filter((w) => w.folder === opened) : []),
    [words, opened],
  );

  const openedVisible = useMemo(() => {
    const q = openSearch.trim().toLowerCase();
    if (!q) return openedWords;
    return openedWords.filter(
      (w) => w.en.toLowerCase().includes(q) || w.ru.toLowerCase().includes(q),
    );
  }, [openedWords, openSearch]);

  /* ---------- создание папки ---------- */
  const onCreate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = cleanFolder(newName);
    if (!name) return;

    if (names.includes(name)) {
      setStatus({ kind: "bad", text: "Папка «" + name + "» уже есть." });
      return;
    }

    ensureFolder(name);
    setNewName("");
    setStatus({ kind: "ok", text: "Папка «" + name + "» создана." });
  };

  /* ---------- переименование ---------- */
  const onRename = (name: string) => {
    const raw = prompt("Новое название папки:", name);
    if (raw === null) return;

    const next = cleanFolder(raw);
    if (!next || next === name) return;

    if (names.includes(next)) {
      setStatus({ kind: "bad", text: "Папка «" + next + "» уже существует." });
      return;
    }

    renameFolder(name, next);
    if (assignFolder === name) setAssignFolder(next);
    if (openFolder === name) setOpenFolder(next);
    setStatus({
      kind: "ok",
      text: "Папка «" + name + "» переименована в «" + next + "».",
    });
  };

  /* ---------- удаление папки ---------- */
  const onDelete = (name: string) => {
    const count = counts.get(name) ?? 0;
    if (
      !confirm(
        "Удалить папку «" +
          name +
          "»? Слов в ней: " +
          count +
          ". Сами слова останутся, но без папки.",
      )
    )
      return;

    deleteFolder(name);
    if (assignFolder === name) closeAssign();
    if (openFolder === name) closeFolderView();
    setStatus({ kind: "ok", text: "Папка «" + name + "» удалена." });
  };

  /* ---------- назначение слов в папку ---------- */
  const openAssign = (name: string) => {
    setAssignFolder(name);
    setSearch("");
    setAssignChecked(
      new Set(words.filter((w) => w.folder === name).map((w) => w.id)),
    );
  };

  const closeAssign = () => {
    setAssignFolder(null);
    setAssignChecked(new Set());
    setSearch("");
  };

  const toggleAssignOne = (id: string) => {
    setAssignChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAssignAll = () => {
    setAssignChecked((prev) => {
      const next = new Set(prev);
      if (allChecked) assignVisible.forEach((w) => next.delete(w.id));
      else assignVisible.forEach((w) => next.add(w.id));
      return next;
    });
  };

  const onSaveAssign = () => {
    if (!assignFolder) return;

    const { added, removed } = assignToFolder(
      assignFolder,
      Array.from(assignChecked),
    );
    const name = assignFolder;

    closeAssign();
    setStatus({
      kind: "ok",
      text:
        "Папка «" +
        name +
        "»: добавлено " +
        added +
        ", убрано " +
        removed +
        ".",
    });
  };

  /* ---------- просмотр папки ---------- */
  const openFolderView = (name: string) => {
    setOpenFolder(name);
    setOpenSearch("");
    closeAssign();
  };

  const closeFolderView = () => {
    setOpenFolder(null);
    setOpenSearch("");
  };

  const removeFromFolder = (w: Word) => {
    updateWord(w.id, { folder: "" });
  };

  const deleteWordFromFolder = (w: Word) => {
    if (!confirm("Удалить слово «" + w.en + "» полностью?")) return;
    deleteWord(w.id);
  };

  return (
    <section className="w-full">
      {opened ? (
        /* ================= внутри папки ================= */
        <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <button
              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px"
              type="button"
              onClick={closeFolderView}
            >
              ← Все папки
            </button>

            <div className="flex items-center gap-1">
              <button
                className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px"
                type="button"
                onClick={() => openAssign(opened)}
              >
                Добавить слова
              </button>
              <button
                className="inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition hover:bg-accent-soft hover:text-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                type="button"
                title="Переименовать"
                onClick={() => onRename(opened)}
              >
                <Pencil width={16} height={16} />
              </button>
              <button
                className="inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition hover:bg-bad-soft hover:text-bad focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                type="button"
                title="Удалить папку"
                onClick={() => onDelete(opened)}
              >
                <Cross width={16} height={16} />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h2 className="m-0 inline-flex items-start gap-[9px] text-[19px] font-bold tracking-[-0.02em]">
              <Heart
                className="mt-0.5 shrink-0 text-accent"
                width={20}
                height={20}
              />
              {opened}
            </h2>
            <span className="rounded-lg bg-accent-soft px-[9px] py-[3px] text-xs font-semibold whitespace-nowrap text-accent">
              {openedWords.length} сл.
            </span>
          </div>

          <div className="mt-4 mb-3 flex flex-wrap items-center gap-2.5">
            <input
              className="min-h-[46px] min-w-0 flex-1 basis-[220px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
              value={openSearch}
              onChange={(e) => setOpenSearch(e.target.value)}
              placeholder="Поиск по словам и переводам"
              autoComplete="off"
            />

            <div
              className="flex items-center gap-1 rounded-xl border border-line bg-panel p-1"
              role="group"
              aria-label="Вид списка слов"
            >
              <button
                className={
                  "min-h-[34px] cursor-pointer rounded-lg px-3 text-[13px] font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent " +
                  (view === "cards"
                    ? "bg-card text-accent shadow-sm"
                    : "text-muted hover:text-ink")
                }
                type="button"
                aria-pressed={view === "cards"}
                onClick={() => changeView("cards")}
              >
                Карточки
              </button>
              <button
                className={
                  "min-h-[34px] cursor-pointer rounded-lg px-3 text-[13px] font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent " +
                  (view === "table"
                    ? "bg-card text-accent shadow-sm"
                    : "text-muted hover:text-ink")
                }
                type="button"
                aria-pressed={view === "table"}
                onClick={() => changeView("table")}
              >
                Таблица
              </button>
            </div>
          </div>

          {openedVisible.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-11 text-center">
              <CatFace
                className="box-content rounded-[28px] bg-accent-soft p-5 text-accent"
                width={52}
                height={52}
              />
              <p className="mt-3 max-w-[320px] text-[15px] text-muted">
                {openedWords.length === 0
                  ? "В папке пока нет слов. Нажмите «Добавить слова»."
                  : "Ничего не найдено."}
              </p>
            </div>
          ) : view === "cards" ? (
            /* ---------- режим «карточки» ---------- */
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,310px),1fr))] gap-2.5 p-0">
              {openedVisible.map((w) => (
                <li
                  key={w.id}
                  className="flex min-w-0 flex-col items-start gap-2.5 rounded-[16px] border border-line p-3.5 transition hover:border-line-strong hover:bg-panel"
                >
                  <div className="flex w-full min-w-0 flex-col">
                    <span className="text-[17px] leading-snug font-bold tracking-[-0.01em] [overflow-wrap:anywhere]">
                      {w.en}
                    </span>
                    <span className="text-sm text-muted [overflow-wrap:anywhere]">
                      {w.ru}
                    </span>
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

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px"
                        type="button"
                        title="Убрать слово из папки (само слово останется)"
                        onClick={() => removeFromFolder(w)}
                      >
                        Убрать
                      </button>
                      <button
                        className="inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition hover:bg-bad-soft hover:text-bad focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        type="button"
                        title="Удалить слово"
                        onClick={() => deleteWordFromFolder(w)}
                      >
                        <Cross width={16} height={16} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            /* ---------- режим «таблица» ---------- */
            <div className="overflow-x-auto rounded-[16px] border border-line">
              <table className="w-full min-w-[520px] border-collapse text-left">
                <thead className="bg-panel text-[13px] text-muted">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Слово</th>
                    <th className="px-3 py-2.5 font-semibold">Перевод</th>
                    <th className="w-[64px] px-3 py-2.5 text-center font-semibold">
                      ✓
                    </th>
                    <th className="w-[64px] px-3 py-2.5 text-center font-semibold">
                      ✗
                    </th>
                    <th className="w-[150px] px-3 py-2.5 text-right font-semibold">
                      <span className="sr-only">Действия</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {openedVisible.map((w) => (
                    <tr
                      key={w.id}
                      className="border-t border-line align-middle transition hover:bg-panel"
                    >
                      <td className="px-3 py-3 text-[15px] font-bold [overflow-wrap:anywhere]">
                        {w.en}
                      </td>
                      <td className="px-3 py-3 text-sm text-muted [overflow-wrap:anywhere]">
                        {w.ru}
                      </td>
                      <td
                        className={
                          "px-3 py-3 text-center text-[13px] font-bold tabular-nums " +
                          (w.ok > 0 ? "text-ok" : "text-muted opacity-60")
                        }
                        title="Правильных ответов"
                      >
                        {w.ok}
                      </td>
                      <td
                        className={
                          "px-3 py-3 text-center text-[13px] font-bold tabular-nums " +
                          (w.fail > 0 ? "text-bad" : "text-muted opacity-60")
                        }
                        title="Ошибочных ответов"
                      >
                        {w.fail}
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        <button
                          className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-card focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px"
                          type="button"
                          title="Убрать слово из папки (само слово останется)"
                          onClick={() => removeFromFolder(w)}
                        >
                          Убрать
                        </button>
                        <button
                          className="ml-1 inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition hover:bg-bad-soft hover:text-bad focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          type="button"
                          title="Удалить слово"
                          onClick={() => deleteWordFromFolder(w)}
                        >
                          <Cross width={16} height={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* ================= список папок ================= */
        <>
          <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[19px] font-bold tracking-[-0.02em]">
              <span>Новая папка</span>
            </div>

            <form
              className="flex flex-wrap items-center gap-2.5"
              onSubmit={onCreate}
              autoComplete="off"
            >
              <input
                className="min-h-[46px] min-w-0 flex-1 basis-[180px] rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft max-[520px]:basis-full"
                list="folder-list"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Название папки / темы"
                autoComplete="off"
              />
              <button
                className="inline-flex min-h-[46px] flex-none cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45 max-[520px]:flex-1 max-[520px]:basis-full"
                type="submit"
              >
                Создать
              </button>
            </form>

            <datalist id="folder-list">
              {names.map((f) => (
                <option key={f} value={f} />
              ))}
            </datalist>

            <p className="mt-3 text-[13px] text-muted">
              Папка появится в списке ниже. Назначить в неё слова можно кнопкой
              «Добавить слова».
            </p>

            {status && (
              <p
                className={
                  "mt-3 text-[13px] " +
                  (status.kind === "ok" ? "text-ok" : "text-bad")
                }
              >
                {status.text}
              </p>
            )}
          </div>

          <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[19px] font-bold tracking-[-0.02em]">
              <div className="inline-flex items-start gap-[9px]">
                <Heart
                  className="shrink-0 text-accent"
                  width={24}
                  height={24}
                />
                <span>Папки ({names.length})</span>
              </div>
            </div>

            {names.length > 0 && (
              <p className="-mt-2 mb-4 text-[13px] text-muted">
                Нажмите на название папки, чтобы посмотреть её слова.
              </p>
            )}

            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-3 p-0">
              {names.map((name) => (
                <li
                  key={name}
                  className="flex min-h-[132px] flex-wrap content-between items-start gap-x-2.5 gap-y-6 rounded-[18px] border border-line bg-panel p-[18px] transition hover:border-line-strong"
                >
                  <button
                    className="min-w-0 flex-1 cursor-pointer text-left text-lg leading-[1.3] font-bold [overflow-wrap:anywhere] hover:text-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    type="button"
                    title="Открыть папку"
                    onClick={() => openFolderView(name)}
                  >
                    {name}
                  </button>

                  <span className="rounded-lg bg-accent-soft px-[9px] py-[3px] text-xs font-semibold whitespace-nowrap text-accent">
                    {(counts.get(name) ?? 0) + " сл."}
                  </span>

                  <div className="flex w-full items-center gap-1">
                    <button
                      className="mr-auto inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-card px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px"
                      type="button"
                      onClick={() => openAssign(name)}
                    >
                      Добавить слова
                    </button>
                    <button
                      className="inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition hover:bg-accent-soft hover:text-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      type="button"
                      title="Переименовать"
                      onClick={() => onRename(name)}
                    >
                      <Pencil width={16} height={16} />
                    </button>
                    <button
                      className="inline-flex size-9 items-center justify-center rounded-[11px] text-muted transition hover:bg-bad-soft hover:text-bad focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      type="button"
                      title="Удалить папку"
                      onClick={() => onDelete(name)}
                    >
                      <Cross width={16} height={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {names.length === 0 && (
              <div className="flex flex-col items-center px-4 py-11 text-center">
                <Sparkle
                  className="box-content rounded-[28px] bg-accent-soft p-5 text-accent"
                  width={52}
                  height={52}
                />
                <p className="mt-3 max-w-[320px] text-[15px] text-muted">
                  Папок пока нет. Создайте первую в форме выше.
                </p>
              </div>
            )}
          </div>
        </>
      )}

      {/* ================= назначение слов в папку ================= */}
      {assignFolder && (
        <div className="mb-4 rounded-[22px] border border-line bg-card p-[18px] shadow-card desk:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[19px] font-bold tracking-[-0.02em]">
            <span className="inline-flex items-start gap-[9px]">
              <Sparkle
                className="shrink-0 text-accent"
                width={16}
                height={16}
              />
              <span>Папка «{assignFolder}»</span>
            </span>
            <button
              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              onClick={closeAssign}
            >
              Закрыть
            </button>
          </div>

          <input
            id="assign-search"
            className="mb-3 min-h-[46px] w-full min-w-0 rounded-[14px] border border-line bg-panel px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-muted hover:border-line-strong focus:border-accent focus:bg-card focus:ring-3 focus:ring-accent-soft"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по словам и переводам"
            autoComplete="off"
          />

          <div className="mb-3 flex flex-wrap items-center gap-2 rounded-[16px] bg-panel py-2.5 pr-2.5 pl-3.5">
            <label className="mr-auto inline-flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold select-none">
              <input
                type="checkbox"
                className="size-[18px] shrink-0 cursor-pointer accent-accent"
                checked={allChecked}
                ref={(el) => {
                  if (el) el.indeterminate = someChecked;
                }}
                onChange={toggleAssignAll}
                disabled={assignVisible.length === 0}
              />
              <span>Выбрать все</span>
            </label>
            <button
              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              disabled={assignChecked.size === 0}
              onClick={() => setAssignChecked(new Set())}
            >
              Снять выделение
            </button>
          </div>

          <ul className="m-0 grid max-h-[430px] list-none grid-cols-[repeat(auto-fill,minmax(min(100%,310px),1fr))] gap-2.5 overflow-y-auto p-0">
            {assignVisible.length === 0 && (
              <li className="col-span-full mt-3 text-[13px] text-muted">
                {words.length === 0
                  ? "Слов пока нет — добавьте их во вкладке «Слова»."
                  : "Ничего не найдено."}
              </li>
            )}

            {assignVisible.map((w) => (
              <li
                key={w.id}
                className="flex min-w-0 items-center gap-3 rounded-[16px] border border-line p-3.5 transition hover:border-line-strong hover:bg-panel has-[:checked]:border-accent has-[:checked]:bg-accent-soft"
              >
                <input
                  type="checkbox"
                  className="size-[18px] shrink-0 cursor-pointer accent-accent"
                  checked={assignChecked.has(w.id)}
                  onChange={() => toggleAssignOne(w.id)}
                  aria-label={"Добавить слово " + w.en + " в папку"}
                />

                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[17px] font-bold tracking-[-0.01em] [overflow-wrap:anywhere]">
                    {w.en}
                  </span>
                  <span className="text-sm text-muted [overflow-wrap:anywhere]">
                    {w.ru}
                  </span>
                  {w.folder && w.folder !== assignFolder && (
                    <span
                      className="mt-[7px] max-w-full self-start overflow-hidden rounded-lg bg-accent-soft px-[9px] py-[3px] text-xs font-semibold text-accent text-ellipsis whitespace-nowrap"
                      title={"Сейчас в папке: " + w.folder}
                    >
                      {w.folder}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              onClick={onSaveAssign}
            >
              Сохранить
              {assignChecked.size
                ? " (в папке: " + assignChecked.size + ")"
                : ""}
            </button>
          </div>

          <p className="mt-3 text-[13px] text-muted">
            Отмеченные слова попадут в папку, снятые — будут из неё убраны. У
            слова может быть только одна папка.
          </p>
        </div>
      )}
    </section>
  );
};
