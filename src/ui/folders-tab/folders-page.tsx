import { useOpenedFolder } from "../../hooks";
import { usePageStore } from "../../store";
import { StatusLine } from "./status-line";
import { FolderAssignPanel } from "./folder-assign-panel";
import { FolderCreateForm } from "./folder-create-form";
import { FolderList } from "./folder-list";
import { FolderWordsView } from "./folder-words-view";

type Props = {
  /** переключить вкладку на «Слова» */
  onOpenWords?: () => void;
};

export const FoldersPage = ({ onOpenWords }: Props) => {
  const { openedFolder } = useOpenedFolder();
  const assignFolder = usePageStore.use.assignFolder();

  if (openedFolder) {
    return (
      <section className="w-full">
        <StatusLine />
        <FolderWordsView folderName={openedFolder} onOpenWords={onOpenWords} />
      </section>
    );
  }

  return (
    <section className="w-full">
      <FolderCreateForm />
      <StatusLine />
      <FolderList />

      {/* key — чтобы отметки и поиск пересчитались под новую папку */}
      {assignFolder && <FolderAssignPanel key={assignFolder} />}
    </section>
  );
};
