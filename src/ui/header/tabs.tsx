import type { TabId } from "../../types";

type Props = {
  tab: TabId;
  onTab: (tab: TabId) => void;
};

const ITEM =
  "flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-[3px] rounded-[16px] px-1.5 py-2 text-xs font-semibold transition desk:flex-none desk:flex-row desk:gap-3 desk:rounded-[14px] desk:px-3.5 desk:py-[13px] desk:text-[15px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

const item = (active: boolean) =>
  ITEM +
  (active
    ? " bg-accent-soft text-accent"
    : " bg-transparent text-muted hover:bg-panel hover:text-ink");

export const Tabs = ({ tab, onTab }: Props) => (
  <nav
    className="fixed right-3 bottom-[calc(12px+env(safe-area-inset-bottom))] left-3 z-20 flex gap-1 rounded-[22px] border border-line bg-card p-1.5 shadow-[0_12px_36px_rgba(30,10,20,0.2)] desk:static desk:flex-col desk:gap-1 desk:rounded-none desk:border-0 desk:bg-transparent desk:p-0 desk:shadow-none"
    aria-label="Основные разделы"
  >
    <button
      className={item(tab === "words")}
      type="button"
      aria-current={tab === "words" ? "page" : undefined}
      onClick={() => onTab("words")}
    >
      <span>Слова</span>
    </button>

    <button
      className={item(tab === "verbs")}
      type="button"
      aria-current={tab === "verbs" ? "page" : undefined}
      onClick={() => onTab("verbs")}
    >
      <span>Глаголы</span>
    </button>

    <button
      className={item(tab === "folders")}
      type="button"
      aria-current={tab === "folders" ? "page" : undefined}
      onClick={() => onTab("folders")}
    >
      <span>Папки</span>
    </button>

    <button
      className={item(tab === "train")}
      type="button"
      aria-current={tab === "train" ? "page" : undefined}
      onClick={() => onTab("train")}
    >
      <span>Тренировка</span>
    </button>
  </nav>
);
