import { Bow, CatFace } from "../../assets";
import { useFolderList } from "../../hooks";
import { FolderCard } from "./folder-card";
import { CARD, EMPTY_BOX, SECTION_TITLE } from "../../constants";

export const FolderList = () => {
  const { names, isEmpty } = useFolderList();

  return (
    <div className={CARD + " mb-4"}>
      <h2 className={SECTION_TITLE + " mb-4"}>
        <Bow className="shrink-0 text-2xl text-accent" />
        <span>Папки</span>
      </h2>

      {isEmpty ? (
        <div className={EMPTY_BOX}>
          <CatFace
            className="box-content rounded-3xl bg-accent-soft p-5 text-accent"
            width={56}
            height={56}
          />
          <p className="mt-3 max-w-80 text-base text-muted">
            Папок пока нет. Создайте первую в форме выше — потом можно будет
            раскладывать по ним слова.
          </p>
        </div>
      ) : (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,310px),1fr))] gap-2.5 p-0">
          {names.map((folderName) => (
            <FolderCard key={folderName} folderName={folderName} />
          ))}
        </ul>
      )}
    </div>
  );
};
