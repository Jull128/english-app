import { CatFace } from "../../assets";
import { useFolderWords, useOpenedFolder } from "../../hooks";
import { BUTTON_GHOST, CARD, EMPTY_BOX, FIELD } from "../../constants";

type Props = {
  folderName: string;
  /** переключить вкладку на «Слова» */
  onOpenWords?: () => void;
};

export const FolderWordsView = ({ folderName, onOpenWords }: Props) => {
  const { closeFolder } = useOpenedFolder();
  const { total, visibleWords, query, setQuery, openInWordsTab } =
    useFolderWords({ folderName, onOpenWords });

  return (
    <section className={CARD}>
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <button className={BUTTON_GHOST} type="button" onClick={closeFolder}>
          ← К списку папок
        </button>

        <span className="mr-auto flex min-w-0 items-center gap-2 text-lg font-bold tracking-[-0.02em]">
          <span className="truncate">{folderName}</span>
          <span className="text-sm font-medium text-muted tabular-nums">
            · {total}
          </span>
        </span>

        <button className={BUTTON_GHOST} type="button" onClick={openInWordsTab}>
          Открыть в «Словах»
        </button>
      </div>

      <input
        className={FIELD + " mb-3 w-full"}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Поиск по словам в папке"
        aria-label="Поиск по словам в папке"
      />

      {visibleWords.length === 0 ? (
        <div className={EMPTY_BOX}>
          <CatFace
            className="box-content rounded-3xl bg-accent-soft p-5 text-accent"
            width={56}
            height={56}
          />
          <p className="mt-3 max-w-80 text-base text-muted">
            {total === 0
              ? "В папке пока нет слов. Добавьте их кнопкой «Добавить слова» в списке папок."
              : "По этому запросу в папке ничего не найдено."}
          </p>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {visibleWords.map((word) => (
            <li
              key={word.id}
              className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl border border-line px-3.5 py-3 transition hover:border-line-strong hover:bg-panel"
            >
              <span className="min-w-0 grow basis-42.5 text-base leading-snug font-bold [overflow-wrap:anywhere]">
                {word.en}
              </span>
              <span className="min-w-0 grow basis-55 text-sm text-muted [overflow-wrap:anywhere]">
                {word.ru}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
