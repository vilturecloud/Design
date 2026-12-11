import { useTranslation } from "react-i18next";

import type { Language } from "../config/i18n";

export function useLanguage() {
  const { i18n } = useTranslation();

  const language: Language = (
    i18n.resolvedLanguage ||
    i18n.language ||
    "en"
  ).startsWith("id")
    ? "id"
    : "en";

  function setLanguage(nextLanguage: Language) {
    if (nextLanguage === language) return;

    void i18n.changeLanguage(nextLanguage);
  }

  function toggleLanguage() {
    setLanguage(language === "en" ? "id" : "en");
  }

  return {
    language,
    setLanguage,
    toggleLanguage,
    isEnglish: language === "en",
    isIndonesian: language === "id",
  };
}
