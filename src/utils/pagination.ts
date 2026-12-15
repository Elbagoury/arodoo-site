/**
 * Article pagination: which articles each listing page shows.
 */
export const ARTICLES_PER_PAGE = 6;

export function pageCount(total: number, perPage = ARTICLES_PER_PAGE): number {
  return Math.max(1, Math.ceil(total / perPage));
}

export interface Page<T> {
  items: T[];
  page: number;
  totalPages: number;
}

/** The items on `page`, or `null` when there is no such page. */
export function paginate<T>(items: readonly T[], page: number, perPage = ARTICLES_PER_PAGE): Page<T> | null {
  const totalPages = pageCount(items.length, perPage);
  if (!Number.isInteger(page) || page < 1 || page > totalPages) return null;
  const start = (page - 1) * perPage;
  return { items: items.slice(start, start + perPage), page, totalPages };
}
