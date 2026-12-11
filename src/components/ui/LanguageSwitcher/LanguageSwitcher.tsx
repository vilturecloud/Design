import { useTranslation } from "react-i18next";

import { useLanguage } from "../../../hooks/useLanguage";

import type { Language } from "../../../config/i18n";

import styles from "./LanguageSwitcher.module.css";

const languages: {
  code: Language;
  label: string;
  title: string;
}[] = [
  {
    code: "en",
    label: "EN",
    title: "English",
  },
  {
    code: "id",
    label: "ID",
    title: "Bahasa Indonesia",
  },
];

export default function LanguageSwitcher() {
  const { t } = useTranslation();

  const { language, setLanguage } = useLanguage();

  return (
    <div
      className={styles.switcher}
      role="group"
      aria-label={t("language.label")}
    >
      {languages.map((item, index) => (
        <div key={item.code} className={styles.item}>
          {index > 0 && (
            <span className={styles.separator} aria-hidden="true">
              /
            </span>
          )}

          <button
            type="button"
            className={[
              styles.button,
              language === item.code ? styles.active : "",
            ].join(" ")}
            onClick={() => setLanguage(item.code)}
            aria-pressed={language === item.code}
            aria-label={item.title}
            title={item.title}
            lang={item.code}
          >
            {item.label}
          </button>
        </div>
      ))}
    </div>
  );
}
