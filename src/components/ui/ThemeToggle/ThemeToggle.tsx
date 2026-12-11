import { Sun, Moon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useTheme } from "../../../hooks/useTheme";

import styles from "./ThemeToggle.module.css";

export default function ThemeToggle() {
  const { t } = useTranslation();

  const { theme, toggleTheme } = useTheme();

  const label =
    theme === "dark" ? t("theme.switchToLight") : t("theme.switchToDark");

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      {theme === "dark" ? (
        <Sun size={19} strokeWidth={1.5} />
      ) : (
        <Moon size={19} strokeWidth={1.5} />
      )}
    </button>
  );
}
