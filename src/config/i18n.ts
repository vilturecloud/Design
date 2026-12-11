import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "../locales/en/translation.json";
import id from "../locales/id/translation.json";

import { BRAND } from "./brand";

export type Language = "en" | "id";

const STORAGE_KEY = `${BRAND.storageKey}-language`;

function getInitialLanguage(): Language {
  const savedLanguage = localStorage.getItem(STORAGE_KEY);

  if (savedLanguage === "en" || savedLanguage === "id") {
    return savedLanguage;
  }

  return "en";
}

function syncLanguage(language: string) {
  const normalizedLanguage = language.startsWith("id") ? "id" : "en";

  document.documentElement.lang = normalizedLanguage;

  localStorage.setItem(STORAGE_KEY, normalizedLanguage);
}

const initialLanguage = getInitialLanguage();

i18n.on("languageChanged", syncLanguage);

void i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: en,
    },
    id: {
      translation: id,
    },
  },

  lng: initialLanguage,

  fallbackLng: "en",

  supportedLngs: ["en", "id"],

  defaultNS: "translation",

  interpolation: {
    escapeValue: false,
  },

  react: {
    useSuspense: false,
  },
});

syncLanguage(initialLanguage);

export default i18n;
