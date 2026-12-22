import { useMemo, useState, type FormEvent } from "react";
import { useStore } from "../store";
import { cleanFolder, folderCounts, folderNames } from "../lib/words";
import { Cross, Heart, Pencil, Sparkle } from "../assets";

type Status = { kind: "ok" | "bad"; text: string } | null;

export const FoldersTab = () => {
  const {
    words,
    folders,
    ensureFolder,
    renameFolder,
    deleteFolder,
    assignToFolder,
  } = useStore();

  const [newName, setNewName] = useState("");
  const [status, setStatus] = useState<Status>(null);

  const [assignFolder, setAssignFolder] = useState<string | null>(null);
  const [assignChecked, setAssignChecked] = useState<Set<string>>(
    () => new Set(),
  );
  const [search, setSearch] = useState("");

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
    setStatus({
      kind: "ok",
      text: "Папка «" + name + "» переименована в «" + next + "».",
    });
  };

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
    setStatus({ kind: "ok", text: "Папка «" + name + "» удалена." });
  };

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

  return (
    <section className="w-full">
      <div className="card">
        <div className="list-header">
          <span>Новая папка</span>
        </div>

        <form className="form-row" onSubmit={onCreate} autoComplete="off">
          <input
            list="folder-list"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Название папки / темы"
            autoComplete="off"
          />
          <button className="btn primary" type="submit">
            Создать
          </button>
        </form>

        <datalist id="folder-list">
          {names.map((f) => (
            <option key={f} value={f} />
          ))}
        </datalist>

        <p className="hint">
          Папка появится в списке ниже. Назначить в неё слова можно кнопкой
          «Добавить слова».
        </p>

        {status && <p className={"hint " + status.kind}>{status.text}</p>}
      </div>

      <div className="card">
        <div className="list-header">
          <div className="list-title">
            <Heart className="list-icon" width={24} height={24} />
            <span>Папки ({names.length})</span>
          </div>
        </div>

        <ul className="folders">
          {names.map((name) => (
            <li key={name} className="folder-item">
              <div className="folder-name">{name}</div>
              <span className="folder-count">
                {(counts.get(name) ?? 0) + " сл."}
              </span>
              <div className="folder-actions">
                <button
                  className="btn ghost small"
                  type="button"
                  onClick={() => openAssign(name)}
                >
                  Добавить слова
                </button>
                <button
                  className="icon-btn"
                  type="button"
                  title="Переименовать"
                  onClick={() => onRename(name)}
                >
                  <Pencil width={16} height={16} />
                </button>
                <button
                  className="icon-btn danger"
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
          <div className="empty">
            <Sparkle className="empty-cat" width={52} height={52} />
            <p className="hint">
              Папок пока нет. Создайте первую в форме выше.
            </p>
          </div>
        )}
      </div>

      {assignFolder && (
        <div className="card">
          <div className="list-header">
            <span className="list-title">
              <Sparkle className="list-icon" width={16} height={16} />
              Папка «{assignFolder}»
            </span>
            <button
              className="btn ghost small"
              type="button"
              onClick={closeAssign}
            >
              Закрыть
            </button>
          </div>

          <input
            id="assign-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по словам и переводам"
            autoComplete="off"
          />

          <div className="bulk-bar">
            <label className="check-all">
              <input
                type="checkbox"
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
              className="btn ghost small"
              type="button"
              disabled={assignChecked.size === 0}
              onClick={() => setAssignChecked(new Set())}
            >
              Снять выделение
            </button>
          </div>

          <ul className="words assign-list">
            {assignVisible.length === 0 && (
              <li className="hint">
                {words.length === 0
                  ? "Слов пока нет — добавьте их во вкладке «Слова»."
                  : "Ничего не найдено."}
              </li>
            )}

            {assignVisible.map((w) => (
              <li key={w.id} className="word-item">
                <input
                  type="checkbox"
                  className="word-check"
                  checked={assignChecked.has(w.id)}
                  onChange={() => toggleAssignOne(w.id)}
                  aria-label={"Добавить слово " + w.en + " в папку"}
                />

                <div className="word-pair">
                  <span className="w-en">{w.en}</span>
                  <span className="w-ru">{w.ru}</span>
                  {w.folder && w.folder !== assignFolder && (
                    <span
                      className="w-folder"
                      title={"Сейчас в папке: " + w.folder}
                    >
                      {w.folder}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="assign-actions">
            <button
              className="btn primary"
              type="button"
              onClick={onSaveAssign}
            >
              Сохранить
              {assignChecked.size
                ? " (в папке: " + assignChecked.size + ")"
                : ""}
            </button>
          </div>

          <p className="hint">
            Отмеченные слова попадут в папку, снятые — будут из неё убраны. У
            слова может быть только одна папка.
          </p>
        </div>
      )}
    </section>
  );
};
