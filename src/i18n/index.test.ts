/**
 * Translation dictionary parity.
 *
 * Every string that exists in English must exist in Arabic and nothing else, so an
 * English label cannot leak into the Arabic-first site.
 */
import { describe, expect, test } from 'vitest';
import { en } from './en';
import { ar } from './ar';
import { languageFromParam, languageParams, localizedPath, splitLanguage, translator } from './index';

type Node = Record<string, unknown>;

function flatten(dict: Node, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(dict)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      out[path] = value;
    } else if (value && typeof value === 'object') {
      Object.assign(out, flatten(value as Node, path));
    }
  }
  return out;
}

const enFlat = flatten(en as unknown as Node);
const arFlat = flatten(ar as unknown as Node);

describe('i18n dictionaries', () => {
  test('Arabic covers every English key', () => {
    const missing = Object.keys(enFlat).filter((key) => !(key in arFlat));
    expect(missing).toEqual([]);
  });

  test('Arabic has no extra keys', () => {
    const extra = Object.keys(arFlat).filter((key) => !(key in enFlat));
    expect(extra).toEqual([]);
  });

  test('no Arabic value is empty', () => {
    const empty = Object.entries(arFlat)
      .filter(([, value]) => value.trim() === '')
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });

  test('placeholders in English are kept in Arabic', () => {
    const mismatched = Object.keys(enFlat).filter((key) => {
      const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      return placeholders(enFlat[key]).join() !== placeholders(arFlat[key]).join();
    });
    expect(mismatched).toEqual([]);
  });
});

describe('language addresses', () => {
  test('Arabic, the primary language, has no prefix; English lives under /en', () => {
    expect(localizedPath('/', 'ar')).toBe('/');
    expect(localizedPath('/', 'en')).toBe('/en/');
    expect(localizedPath('/register/', 'en')).toBe('/en/register/');
  });

  test('a path splits back into its language and the unprefixed path', () => {
    expect(splitLanguage('/')).toEqual({ language: 'ar', path: '/' });
    expect(splitLanguage('/articles/welcome/')).toEqual({ language: 'ar', path: '/articles/welcome/' });
    expect(splitLanguage('/en/')).toEqual({ language: 'en', path: '/' });
    expect(splitLanguage('/en/articles/')).toEqual({ language: 'en', path: '/articles/' });
  });

  test('every page is built once per language', () => {
    expect(languageParams()).toEqual([{ params: { lang: 'en' } }, { params: { lang: undefined } }]);
    expect(languageFromParam(undefined)).toBe('ar');
    expect(languageFromParam('en')).toBe('en');
    expect(() => languageFromParam('ar')).toThrow();
  });

  test('a translator fills placeholders in its own language', () => {
    expect(translator('en')('articles.pageOf', { page: 2, total: 3 })).toBe('Page 2 of 3');
    expect(translator('ar')('articles.pageOf', { page: 2, total: 3 })).toBe('الصفحة 2 من 3');
  });
});
