import { useState } from "react";
import { useStore, type CloudState } from "../store";
import { currentTheme, toggleTheme, type Theme } from "../theme";
import { CatFace, CloudIcon, Moon, Sun } from "../assets";

export type TabId = "words" | "train" | "folders";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "words", label: "Слова" },
  { id: "train", label: "Тренировка" },
  { id: "folders", label: "Папки" },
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
    <header>
      <div className="header-top">
        <div className="brand">
          <CatFace className="brand-cat" width={34} height={34} />
          <h1>Тренажёр английских слов</h1>
        </div>

        <div className="header-actions">
          <span
            className={"cloud-status " + CLOUD_CLASS[cloudState]}
            title={user && user.email ? user.email : ""}
          >
            <CloudIcon width={14} height={14} />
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

          <button
            className="theme-toggle"
            type="button"
            onClick={() => setTheme(toggleTheme())}
            aria-label={themeLabel}
            title={themeLabel}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>

      <nav className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={"tab" + (tab === t.id ? " active" : "")}
            type="button"
            onClick={() => onTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
