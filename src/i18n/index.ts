import { en, type Dictionary, type TranslationKey } from './en';
import { ar } from './ar';
import { LANGUAGES, isLanguageCode, type Direction, type LanguageCode } from './locales';

export type { TranslationKey, Dictionary } from './en';
export { en } from './en';
export { ar } from './ar';
export type { LanguageCode, Direction } from './locales';
export { LANGUAGES, isLanguageCode } from './locales';

const dictionaries: Record<LanguageCode, Dictionary> = { en, ar };

export const LANGUAGE_META: Record<
  LanguageCode,
  { dir: Direction; htmlLang: string; label: string; ogLocale: string }
> = {
  en: { dir: 'ltr', htmlLang: 'en', label: 'English', ogLocale: 'en_GB' },
  ar: { dir: 'rtl', htmlLang: 'ar', label: 'العربية', ogLocale: 'ar_SA' },
};

/**
 * The site's primary language. It is served without a prefix (`/`, `/articles/`); every
 * other language lives under its code (`/en/`, `/en/articles/`).
 *
 * The browser's language is deliberately not consulted: a visitor whose browser is set to
 * another language still lands on Arabic and can switch.
 */
export const DEFAULT_LANGUAGE: LanguageCode = 'ar';

export function directionFor(language: LanguageCode): Direction {
  return LANGUAGE_META[language].dir;
}

/** Resolve a dotted key to its raw string in a dictionary. */
function lookup(dict: Dictionary, key: string): string | undefined {
  const parts = key.split('.');
  let cursor: unknown = dict;
  for (const part of parts) {
    if (typeof cursor !== 'object' || cursor === null) return undefined;
    cursor = (cursor as Record<string, unknown>)[part];
  }
  return typeof cursor === 'string' ? cursor : undefined;
}

/** Replace `{placeholder}` tokens with the supplied values. */
function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

/** The whole dictionary of one language, for the lists (`dictionary('ar').pricing.perks`). */
export function dictionary(language: LanguageCode): Dictionary {
  return dictionaries[language];
}

/** The translator for one language, e.g. `translator('ar')('website.startTrial')`. */
export function translator(language: LanguageCode): Translate {
  return (key, params) => interpolate(lookup(dictionaries[language], key) ?? lookup(en, key) ?? key, params);
}

/**
 * The `lang` route parameter of a page: `undefined` for the default language (no prefix),
 * the code otherwise. Every page under `src/pages/[...lang]/` is built once per entry.
 */
export function languageParams(): Array<{ params: { lang: string | undefined } }> {
  return LANGUAGES.map((language) => ({
    params: { lang: language === DEFAULT_LANGUAGE ? undefined : language },
  }));
}

/** The language a `[...lang]` route parameter names. */
export function languageFromParam(param: string | undefined): LanguageCode {
  if (param === undefined) return DEFAULT_LANGUAGE;
  if (isLanguageCode(param) && param !== DEFAULT_LANGUAGE) return param;
  throw new Error(`Unknown language segment "${param}"`);
}

/**
 * A site path in `language`: `localizedPath('/articles/', 'en')` → `/en/articles/`.
 * `path` is the default-language path and starts with `/`.
 */
export function localizedPath(path: string, language: LanguageCode): string {
  return language === DEFAULT_LANGUAGE ? path : `/${language}${path}`;
}

/** The language of a site path and the same path in the default language. */
export function splitLanguage(pathname: string): { language: LanguageCode; path: string } {
  const match = /^\/([a-z]{2})(\/.*)?$/.exec(pathname);
  if (match && isLanguageCode(match[1]) && match[1] !== DEFAULT_LANGUAGE) {
    return { language: match[1], path: match[2] ?? '/' };
  }
  return { language: DEFAULT_LANGUAGE, path: pathname };
}
