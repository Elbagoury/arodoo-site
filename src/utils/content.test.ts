import { describe, expect, test } from 'vitest';
import { counterpartPath, docsTree, glossaryLetter, indexEntries, type RawEntry } from './content';

const raw = (id: string, data: Partial<RawEntry['data']> = {}): RawEntry => ({
  id,
  data: { title: id.split('/').pop()!, description: 'd', ...data },
});

describe('indexEntries', () => {
  test('derives language, slug and URL, including Arabic and nested slugs', () => {
    const { ar, en } = indexEntries('glossary', [raw('ar/glossary/أساس-الاستحقاق'), raw('en/glossary/accrual-basis')]);
    expect(ar[0]).toMatchObject({ language: 'ar', slug: 'أساس-الاستحقاق', url: '/glossary/أساس-الاستحقاق/' });
    expect(en[0]).toMatchObject({ language: 'en', slug: 'accrual-basis', url: '/en/glossary/accrual-basis/' });

    const docs = indexEntries('docs', [raw('en/docs/technical/sales/customers')]);
    expect(docs.en[0]!.url).toBe('/en/docs/technical/sales/customers/');
  });

  test('pages sit at the root', () => {
    expect(indexEntries('pages', [raw('ar/pages/terms')]).ar[0]!.url).toBe('/terms/');
  });

  test('links the two languages when each names the other', () => {
    const { ar, en } = indexEntries('articles', [
      raw('ar/articles/القيود-اليومية', { translation: 'manual-journals' }),
      raw('en/articles/manual-journals', { translation: 'القيود-اليومية' }),
    ]);
    expect(ar[0]!.counterpart?.url).toBe('/en/articles/manual-journals/');
    expect(counterpartPath(en[0]!)).toBe('/articles/القيود-اليومية/');
  });

  test('an entry in one language switches to the other language listing', () => {
    const { ar } = indexEntries('articles', [raw('ar/articles/نقطة-التعادل')]);
    expect(counterpartPath(ar[0]!)).toBe('/en/articles/');
  });

  test('fails on a broken or one-way translation', () => {
    expect(() => indexEntries('articles', [raw('ar/articles/x', { translation: 'nope' })])).toThrow(/has no en\/articles\/nope/);
    expect(() =>
      indexEntries('articles', [raw('ar/articles/x', { translation: 'y' }), raw('en/articles/y')]),
    ).toThrow(/must name "x"/);
  });

  test('fails on bad slugs, reserved slugs and a cover without alt text', () => {
    expect(() => indexEntries('articles', [raw('en/articles/Bad_Slug')])).toThrow(/slug/);
    expect(() => indexEntries('articles', [raw('en/articles/page')])).toThrow(/reserved/);
    expect(() => indexEntries('articles', [raw('en/articles/a', { cover: '/x.svg' })])).toThrow(/coverAlt/);
  });

  test('sorts articles newest first and leaves drafts out', () => {
    const { en } = indexEntries('articles', [
      raw('en/articles/old', { date: '2025-01-01' }),
      raw('en/articles/new', { date: '2026-01-01' }),
      raw('en/articles/undated'),
      raw('en/articles/hidden', { draft: true }),
    ]);
    expect(en.map((entry) => entry.slug)).toEqual(['new', 'old', 'undated']);
  });
});

describe('docsTree', () => {
  test('nests pages under their module', () => {
    const { en } = indexEntries('docs', [raw('en/docs/technical/sales'), raw('en/docs/technical/sales/customers')]);
    const [root] = docsTree(en);
    expect(root!.slug).toBe('technical');
    expect(root!.children[0]!.entry?.slug).toBe('technical/sales');
    expect(root!.children[0]!.children[0]!.entry?.slug).toBe('technical/sales/customers');
  });
});

describe('glossaryLetter', () => {
  test('files Arabic terms without the article and with plain alef', () => {
    expect(glossaryLetter('الاستهلاك')).toBe('ا');
    expect(glossaryLetter('أرباح رأسمالية')).toBe('ا');
    expect(glossaryLetter('تمويل')).toBe('ت');
    expect(glossaryLetter('accrual basis')).toBe('A');
  });
});
