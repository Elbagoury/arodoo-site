import type { LanguageCode } from '../i18n/locales';

/*
 * Gregorian calendar with Latin digits in both languages: `ar-SA` alone would switch to the
 * Hijri calendar, and an article dated differently per language reads as two dates.
 */
const LOCALES: Record<LanguageCode, string> = {
  ar: 'ar-SA-u-ca-gregory-nu-latn',
  en: 'en-GB',
};

/** `2026-10-20` → "20 October 2026" / "20 أكتوبر 2026", read as a calendar day (UTC). */
export function formatArticleDate(date: string, language: LanguageCode): string {
  return new Intl.DateTimeFormat(LOCALES[language], { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}
