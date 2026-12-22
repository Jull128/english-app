import { useState } from "react";
import { useStore, type CloudState } from "../store";
import { currentTheme, toggleTheme, type Theme } from "../theme";

export type TabId = "words" | "train" | "folders";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "words", label: "Слова" },
  { id: "train", label: "Тренировка" },
  { id: "folders", label: "Папки" },
];

const CLOUD_TEXT: Record<CloudState, string> = {
  local: "Локально",
  connecting: "Подключение…",
  syncing: "Загрузка…",
  ready: "Облако",
  error: "Облако недоступно",
};

const CLOUD_CLASS: Record<CloudState, string> = {
  local: "",
  connecting: "pending",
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

  return (
    <header>
      <div className="header-top">
        <h1>Тренажёр английских слов</h1>

        <div className="header-actions">
          <span
            className={"cloud-status " + CLOUD_CLASS[cloudState]}
            title={user && user.email ? user.email : ""}
          >
            {CLOUD_TEXT[cloudState]}
          </span>

          {cloudState !== "local" && user && user.anon && (
            <button
              className="btn ghost small"
              type="button"
              onClick={() => void signIn()}
            >
              Войти
            </button>
          )}

          {cloudState !== "local" && user && !user.anon && (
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
            <span>{theme === "dark" ? "☀️" : "🌙"}</span>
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
