/** Where the reader's light or dark choice for the article pages is remembered. */
export const THEME_STORAGE_KEY = 'arodoo.articleTheme';

/**
 * Applies the saved theme, or the operating system's preference, before the first paint.
 *
 * Runs as an inline script in <head> (see `Base.astro`), so it is serialised with
 * `toString()`: it must not reference anything outside its own body but its argument.
 */
export function applyInitialTheme(storageKey: string): void {
  let theme: string | null = null;
  try {
    theme = localStorage.getItem(storageKey);
  } catch {
    /* storage unavailable (private mode) */
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
}
