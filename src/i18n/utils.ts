import { defaultLocale, locales } from "./config";
import { es } from "./translations/es";
import { en } from "./translations/en";
import type { Locale, TranslationSchema } from "./types";

const translations = { es, en };

export function getLocaleFromUrl(url: URL): Locale {
  const [, lang] = url.pathname.split("/");
  if (locales.includes(lang as Locale)) {
    return lang as Locale;
  }
  return defaultLocale;
}

export function useTranslations(locale: Locale): TranslationSchema {
  return translations[locale] || es;
}

export function getLocalizedPath(path: string, locale: Locale): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (locale === defaultLocale) {
    return cleanPath;
  }
  return `/${locale}${cleanPath === "/" ? "" : cleanPath}`;
}
