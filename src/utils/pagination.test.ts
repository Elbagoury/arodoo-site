import { describe, expect, test } from 'vitest';
import { pageCount, paginate } from './pagination';

describe('article pagination', () => {
  const items = Array.from({ length: 13 }, (_, i) => i + 1);

  test('splits the items into pages of six', () => {
    expect(pageCount(items.length)).toBe(3);
    expect(paginate(items, 1)).toEqual({ items: [1, 2, 3, 4, 5, 6], page: 1, totalPages: 3 });
    expect(paginate(items, 3)).toEqual({ items: [13], page: 3, totalPages: 3 });
  });

  test('an empty list still has one (empty) page', () => {
    expect(paginate([], 1)).toEqual({ items: [], page: 1, totalPages: 1 });
  });

  test('pages outside the range do not exist', () => {
    expect(paginate(items, 0)).toBeNull();
    expect(paginate(items, 4)).toBeNull();
    expect(paginate(items, Number.NaN)).toBeNull();
    expect(paginate(items, 1.5)).toBeNull();
  });
});
