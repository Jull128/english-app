import { useFolderAssign } from "../../hooks";
import { BUTTON_GHOST, BUTTON_PRIMARY, CARD, FIELD } from "../../constants";

export const FolderAssignPanel = () => {
  const {
    folderName,
    query,
    setQuery,
    visibleWords,
    checkedIds,
    activeCheckedIds,
    allChecked,
    someChecked,
    toggle,
    toggleAll,
    clearChecked,
    save,
    closePanel,
  } = useFolderAssign();

  if (!folderName) {
    return null;
  }

  return (
    <div className={CARD + " border-accent"}>
      <h2 className="mb-3 text-lg font-bold">
        Добавить слова в папку «{folderName}»
      </h2>

      <input
        className={FIELD + " mb-3 w-full"}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Поиск слова или перевода"
        aria-label="Поиск слова или перевода"
      />

      {visibleWords.length > 0 ? (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-panel py-2.5 pr-2.5 pl-3.5">
            <label className="mr-auto inline-flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold select-none">
              <input
                type="checkbox"
                className="size-4.5 shrink-0 cursor-pointer accent-accent"
                checked={allChecked}
                ref={(element) => {
                  if (element) element.indeterminate = someChecked;
                }}
                onChange={toggleAll}
              />
              <span>Выбрать все</span>
            </label>

            <button
              className={BUTTON_GHOST}
              type="button"
              disabled={activeCheckedIds.length === 0}
              onClick={clearChecked}
            >
              Снять выделение
            </button>
          </div>

          <ul className="m-0 mb-4 grid max-h-105 list-none grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-2 overflow-y-auto p-0">
            {visibleWords.map((word) => (
              <li
                key={word.id}
                className="flex min-w-0 items-start gap-2.5 rounded-2xl border border-line p-2.5 has-[:checked]:border-accent has-[:checked]:bg-accent-soft"
              >
                <input
                  type="checkbox"
                  className="mt-1 size-4.5 shrink-0 cursor-pointer accent-accent"
                  checked={checkedIds.has(word.id)}
                  onChange={() => toggle(word.id)}
                  aria-label={`Выбрать слово ${word.en}`}
                />
                <div className="flex min-w-0 flex-col">
                  <span className="text-base font-bold [overflow-wrap:anywhere]">
                    {word.en}
                  </span>
                  <span className="text-sm text-muted [overflow-wrap:anywhere]">
                    {word.ru}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mb-4 py-6 text-center text-base text-muted">
          Ничего не найдено. Измените запрос или закройте панель.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-sm text-muted">
          {activeCheckedIds.length === 0
            ? "Ничего не отмечено"
            : `Отмечено слов: ${activeCheckedIds.length}`}
        </span>

        <div className="flex gap-2">
          <button className={BUTTON_PRIMARY} type="button" onClick={save}>
            Сохранить
          </button>
          <button className={BUTTON_GHOST} type="button" onClick={closePanel}>
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
};
