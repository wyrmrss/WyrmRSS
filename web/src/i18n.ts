import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import zhTW from "./locales/zh-TW.json";
import { STORAGE_KEYS } from "./utils/constants";

export const resources = {
  en: { translation: en },
  "zh-TW": { translation: zhTW },
};

export const availableLanguages = Object.keys(resources);

/**
 * Locale for dates and numbers: the requested one, unless the text fell back to another language.
 * This avoids German dates in English text, for example.
 */
export function formatLocale(): string {
  // Either a language Wyrm supports or the browser's language.
  const requested = i18n.language;
  // Either a language Wyrm supports or en as fallback.
  const resolved = i18n.resolvedLanguage ?? "en";
  if (baseLanguage(requested) === baseLanguage(resolved)) {
    return requested;
  }
  return resolved;
}

/** `de` for `de-AT`. */
function baseLanguage(locale: string): string {
  return locale.split("-")[0];
}

i18n.on("languageChanged", () => {
  document.documentElement.lang = formatLocale();
});

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: resources,
    fallbackLng: "en",
    // Keys are flat, the dots are part of the key.
    keySeparator: false,
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: STORAGE_KEYS.language,
      // No caching: only setLanguage stores a language.
      caches: [],
    },
    interpolation: { escapeValue: false },
  });

/** Switches to `language`, or back to the browser's language when null. */
export function setLanguage(language: string | null) {
  if (language === null) {
    localStorage.removeItem(STORAGE_KEYS.language);
    i18n.changeLanguage();
  } else {
    localStorage.setItem(STORAGE_KEYS.language, language);
    i18n.changeLanguage(language);
  }
}

export default i18n;
