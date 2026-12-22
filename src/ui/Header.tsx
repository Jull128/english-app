import { useState, type ReactNode } from "react";
import { useStore, type CloudState } from "../store";
import { currentTheme, toggleTheme, type Theme } from "../theme";
import { CatFace, CloudIcon, Moon, Sun } from "../assets";

export type TabId = "words" | "train" | "folders";

const TabIcon = ({ children }: { children: ReactNode }) => (
  <svg
    width={21}
    height={21}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const TABS: Array<{ id: TabId; label: string; icon: ReactNode }> = [
  {
    id: "words",
    label: "Слова",
    icon: (
      <TabIcon>
        <path d="M12 6v14M3 5h5a4 4 0 0 1 4 3 4 4 0 0 1 4-3h5v13h-6a3 3 0 0 0-3 2 3 3 0 0 0-3-2H3z" />
      </TabIcon>
    ),
  },
  {
    id: "train",
    label: "Тренировка",
    icon: (
      <TabIcon>
        <path d="M13 2 4 14h7l-1 8 10-13h-7z" />
      </TabIcon>
    ),
  },
  {
    id: "folders",
    label: "Папки",
    icon: (
      <TabIcon>
        <path d="M3 6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      </TabIcon>
    ),
  },
];

const CLOUD_TEXT: Record<CloudState, string> = {
  disabled: "Локально",
  signedOut: "Вход не выполнен",
  syncing: "Загрузка…",
  ready: "Облако",
  error: "Облако недоступно",
};

const CLOUD_COLOR: Record<CloudState, string> = {
  disabled: "text-muted",
  signedOut: "text-muted",
  syncing: "text-accent",
  ready: "text-ok",
  error: "text-bad",
};

type Props = {
  tab: TabId;
  onTab: (tab: TabId) => void;
};

export const Header = ({ tab, onTab }: Props) => {
  const { cloudState, user, signIn, signOut } = useStore();
  const [theme, setTheme] = useState<Theme>(currentTheme);

  const themeLabel =
    theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему";
  const canSignIn = cloudState === "signedOut" || cloudState === "error";
  const signedIn =
    Boolean(user) && (cloudState === "ready" || cloudState === "syncing");

  return (
    <header className="mb-[18px] flex flex-wrap items-center gap-3 desk:fixed desk:inset-y-0 desk:left-0 desk:z-10 desk:m-0 desk:flex desk:w-[264px] desk:flex-col desk:flex-nowrap desk:items-stretch desk:overflow-y-auto desk:border-r desk:border-line desk:bg-card desk:px-[18px] desk:pt-7 desk:pb-5">
      <div className="flex min-w-0 flex-1 items-center gap-3 desk:mb-6 desk:flex-none desk:px-1.5">
        <span className="grid size-[46px] flex-none place-items-center rounded-[15px] bg-accent-soft text-accent">
          <CatFace width={30} height={30} />
        </span>
        <h1 className="m-0 text-[17px] leading-[1.2] font-extrabold tracking-[-0.02em]">
          Тренажёр английских слов
        </h1>
      </div>

      <nav
        className="fixed right-3 bottom-[calc(12px+env(safe-area-inset-bottom))] left-3 z-20 flex gap-1 rounded-[22px] border border-line bg-card p-1.5 shadow-[0_12px_36px_rgba(30,10,20,0.2)] desk:static desk:flex-col desk:gap-1 desk:rounded-none desk:border-0 desk:bg-transparent desk:p-0 desk:shadow-none"
        aria-label="Основные разделы"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            className={
              "flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-[3px] rounded-[16px] px-1.5 py-2 text-xs font-semibold transition desk:flex-none desk:flex-row desk:gap-3 desk:rounded-[14px] desk:px-3.5 desk:py-[13px] desk:text-[15px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent " +
              (tab === t.id
                ? "bg-accent-soft text-accent"
                : "bg-transparent text-muted hover:bg-panel hover:text-ink")
            }
            type="button"
            aria-current={tab === t.id ? "page" : undefined}
            onClick={() => onTab(t.id)}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <div className="order-3 flex w-full items-center justify-between gap-2.5 desk:order-0 desk:mt-auto desk:flex-col desk:items-stretch desk:rounded-[18px] desk:bg-panel desk:p-3.5">
        <span
          className={
            "inline-flex items-center gap-[7px] text-[13px] font-medium " +
            CLOUD_COLOR[cloudState]
          }
          title={user && user.email ? user.email : ""}
        >
          <CloudIcon width={16} height={16} />
          {CLOUD_TEXT[cloudState]}
        </span>

        {canSignIn && (
          <button
            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-transparent bg-accent px-3.5 py-[7px] text-[13px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
            type="button"
            onClick={() => void signIn()}
          >
            Войти через Google
          </button>
        )}

        {signedIn && (
          <button
            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
            type="button"
            onClick={() => void signOut()}
          >
            Выйти
          </button>
        )}
      </div>

      <button
        className="order-2 inline-flex size-11 flex-none cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border border-line bg-card p-0 text-sm font-semibold text-muted transition hover:border-accent hover:text-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent desk:order-0 desk:w-full desk:justify-start desk:border-transparent desk:px-3.5"
        type="button"
        onClick={() => setTheme(toggleTheme())}
        aria-label={themeLabel}
        title={themeLabel}
      >
        {theme === "dark" ? <Sun /> : <Moon />}
        <span className="hidden desk:inline">
          {theme === "dark" ? "Светлая тема" : "Тёмная тема"}
        </span>
      </button>
    </header>
  );
};
