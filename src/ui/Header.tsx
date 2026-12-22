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

const CLOUD_CLASS: Record<CloudState, string> = {
  disabled: "",
  signedOut: "",
  syncing: "pending",
  ready: "ok",
  error: "bad",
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
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark">
          <CatFace width={30} height={30} />
        </span>
        <h1>Тренажёр английских слов</h1>
      </div>

      <nav className="tabs" aria-label="Основные разделы">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={"tab" + (tab === t.id ? " active" : "")}
            type="button"
            aria-current={tab === t.id ? "page" : undefined}
            onClick={() => onTab(t.id)}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <div className="account">
        <span
          className={"cloud-status " + CLOUD_CLASS[cloudState]}
          title={user && user.email ? user.email : ""}
        >
          <CloudIcon width={16} height={16} />
          {CLOUD_TEXT[cloudState]}
        </span>

        {canSignIn && (
          <button
            className="btn primary small"
            type="button"
            onClick={() => void signIn()}
          >
            Войти через Google
          </button>
        )}

        {signedIn && (
          <button
            className="btn ghost small"
            type="button"
            onClick={() => void signOut()}
          >
            Выйти
          </button>
        )}
      </div>

      <button
        className="theme-toggle"
        type="button"
        onClick={() => setTheme(toggleTheme())}
        aria-label={themeLabel}
        title={themeLabel}
      >
        {theme === "dark" ? <Sun /> : <Moon />}
        <span className="theme-text">
          {theme === "dark" ? "Светлая тема" : "Тёмная тема"}
        </span>
      </button>
    </header>
  );
};
