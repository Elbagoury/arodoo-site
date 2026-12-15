/**
 * The locale vocabulary.
 *
 * Kept apart from the provider so anything can import the language codes without pulling in
 * the dictionaries and the DOM. It holds no strings.
 */
export type LanguageCode = 'en' | 'ar';

export type Direction = 'ltr' | 'rtl';

export const LANGUAGES: readonly LanguageCode[] = ['en', 'ar'];

export function isLanguageCode(value: unknown): value is LanguageCode {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}
