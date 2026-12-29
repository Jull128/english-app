import { Cross, Pencil } from "../../assets";
import { useFolderCard } from "../../hooks";
import { usePageStore } from "../../store";
import { BUTTON_GHOST, BUTTON_PRIMARY, ICON_BUTTON } from "../../constants";

type Props = {
  folderName: string;
};

export const FolderCard = ({ folderName }: Props) => {
  const { count, rename, remove } = useFolderCard(folderName);

  const openFolder = usePageStore.use.openFolder();
  const openAssign = usePageStore.use.openAssign();

  return (
    <li className="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-line p-3.5 transition hover:border-line-strong hover:bg-panel">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <button
            className="cursor-pointer bg-transparent p-0 text-left text-lg leading-snug font-bold tracking-[-0.01em] [overflow-wrap:anywhere] hover:text-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
            type="button"
            onClick={() => openFolder(folderName)}
          >
            {folderName}
          </button>

          <div className="text-sm text-muted">
            {count === 0 ? "слов нет" : `слов: ${count}`}
          </div>
        </div>

        <div className="flex shrink-0 gap-0.5">
          <button
            className={ICON_BUTTON + " hover:bg-accent-soft hover:text-accent"}
            type="button"
            title="Переименовать папку"
            aria-label={`Переименовать папку ${folderName}`}
            onClick={rename}
          >
            <Pencil width={16} height={16} />
          </button>
          <button
            className={ICON_BUTTON + " hover:bg-bad-soft hover:text-bad"}
            type="button"
            title="Удалить папку"
            aria-label={`Удалить папку ${folderName}`}
            onClick={remove}
          >
            <Cross width={16} height={16} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          className={BUTTON_PRIMARY + " grow"}
          type="button"
          onClick={() => openFolder(folderName)}
        >
          Открыть
        </button>
        <button
          className={BUTTON_GHOST + " grow"}
          type="button"
          onClick={() => openAssign(folderName)}
        >
          Добавить слова
        </button>
      </div>
    </li>
  );
};
