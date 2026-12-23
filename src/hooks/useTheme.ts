import { useCallback, useState } from "react";
import { currentTheme, toggleTheme, type Theme } from "../lib/theme";

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  const label =
    theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему";

  const toggle = useCallback(() => setTheme(toggleTheme(theme)), [theme]);

  return { theme, isDark: theme === "dark", label, toggle };
};
