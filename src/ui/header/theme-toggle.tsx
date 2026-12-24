import { Moon, Sun } from "../../assets";

type Props = {
  isDark: boolean;
  onToggle: () => void;
};

export const ThemeToggle = ({ isDark, onToggle }: Props) => (
  <button
    className="order-2 inline-flex size-11 flex-none cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border border-line bg-card p-0 text-sm font-semibold text-muted transition hover:border-accent hover:text-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent desk:order-0 desk:w-full desk:justify-start desk:border-transparent desk:px-3.5"
    type="button"
    onClick={onToggle}
    aria-label={isDark ? "Включить светлую тему" : "Включить тёмную тему"}
    title={isDark ? "Включить светлую тему" : "Включить тёмную тему"}
  >
    {isDark ? <Sun /> : <Moon />}
    <span className="hidden desk:inline">
      {isDark ? "Светлая тема" : "Тёмная тема"}
    </span>
  </button>
);
