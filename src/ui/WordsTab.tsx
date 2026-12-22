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

      <form className="card form-row" onSubmit={onAdd} autoComplete="off">
        <input
          value={en}
          onChange={(e) => setEn(e.target.value)}
          placeholder="Английское слово"
          autoComplete="off"
        />
        <input
          value={ru}
          onChange={(e) => setRu(e.target.value)}
          placeholder="Перевод"
          autoComplete="off"
        />
        <input
          list="folder-list"
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          placeholder="Папка / тема (необязательно)"
        />
        <button className="btn primary" type="submit">
          Добавить
        </button>
      </form>

      {status && (
        <p className={"status-message " + status.kind} role="status">
          {status.text}
        </p>
      )}

      <details className="card import-card">
        <summary>
          <span>
            <span className="import-title">Загрузить список из файла</span>
            <span className="import-subtitle">
              Добавьте сразу много слов из .txt или .rtf
            </span>
          </span>
        </summary>

        <div className="import-body">
          <div className="form-row">
            <label className="btn ghost">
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
              list="folder-list"
              value={importFolder}
              onChange={(e) => setImportFolder(e.target.value)}
              placeholder="Папка для загружаемых слов"
            />
          </div>

          <p className="hint">
            Одна строка — одна пара: <code>apple — яблоко</code>,{" "}
            <code>apple;яблоко</code>, <code>apple=яблоко</code> или через
            табуляцию. Нумерация в начале строки отбрасывается, пустые строки и
            строки без разделителя пропускаются, дубликаты не добавляются.
            Кодировка .txt: UTF-8 или Windows-1251.
          </p>
        </div>
      </details>

      <div className="card">
        <div className="list-header">
          <span className="list-title">
            <Bow className="list-icon" width={16} height={16} />
            Слова ({words.length})
          </span>
          <div className="list-actions">
            <button
              className="btn ghost small"
              type="button"
              onClick={onExport}
            >
              Экспорт
            </button>
            <label className="btn ghost small">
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

        <div className="list-filter">
          <select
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
          <div className="bulk-bar">
            <label className="check-all">
              <input
                type="checkbox"
                checked={allChecked}
                ref={(el) => {
                  if (el) el.indeterminate = someChecked;
                }}
                onChange={toggleAll}
              />
              <span>Выбрать все</span>
            </label>

            <button
              className="btn ghost small"
              type="button"
              disabled={activeSelected.length === 0}
              onClick={() => setSelected(new Set())}
            >
              Снять выделение
            </button>

            <button
              className="btn danger small"
              type="button"
              disabled={activeSelected.length === 0}
              onClick={onDeleteSelected}
            >
              Удалить выбранные
              {activeSelected.length ? " (" + activeSelected.length + ")" : ""}
            </button>
          </div>
        )}

        <ul className="words">
          {visible.map((w) => {
            if (editingId === w.id) {
              return (
                <li key={w.id} className="word-item editing">
                  <input
                    className="inline-input"
                    value={editEn}
                    onChange={(e) => setEditEn(e.target.value)}
                    onKeyDown={(e) => onRowKey(e, w)}
                    autoFocus
                  />
                  <input
                    className="inline-input"
                    value={editRu}
                    onChange={(e) => setEditRu(e.target.value)}
                    onKeyDown={(e) => onRowKey(e, w)}
                  />
                  <input
                    className="inline-input"
                    list="folder-list"
                    value={editFolder}
                    onChange={(e) => setEditFolder(e.target.value)}
                    onKeyDown={(e) => onRowKey(e, w)}
                    placeholder="Папка / тема"
                  />
                  <div className="word-actions">
                    <button
                      className="btn primary small"
                      type="button"
                      onClick={() => commitEdit(w)}
                    >
                      Сохранить
                    </button>
                    <button
                      className="btn ghost small"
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
              <li key={w.id} className="word-item">
                <input
                  type="checkbox"
                  className="word-check"
                  checked={selected.has(w.id)}
                  onChange={() => toggleOne(w.id)}
                  aria-label={"Выбрать слово " + w.en}
                  title="Выбрать для удаления"
                />

                <div className="word-pair">
                  <span className="w-en">{w.en}</span>
                  <span className="w-ru">{w.ru}</span>
                  {w.folder && (
                    <span className="w-folder" title={"Папка: " + w.folder}>
                      {w.folder}
                    </span>
                  )}
                </div>

                <span
                  className="word-stats"
                  title="Правильных / ошибочных ответов"
                >
                  {"✓" + w.ok + " ✗" + w.fail}
                </span>

                <div className="word-actions">
                  <button
                    className="icon-btn"
                    type="button"
                    title="Редактировать"
                    onClick={() => startEdit(w)}
                  >
                    <Pencil width={16} height={16} />
                  </button>
                  <button
                    className="icon-btn danger"
                    type="button"
                    title="Удалить"
                    onClick={() => {
                      if (confirm("Удалить «" + w.en + "»?")) deleteWord(w.id);
                    }}
                  >
                    <Cross width={16} height={16} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {visible.length === 0 && (
          <div className="empty">
            <CatFace className="empty-cat" width={56} height={56} />
            <p className="hint">{emptyText}</p>
          </div>
        )}
      </div>
    </section>
  );
};
