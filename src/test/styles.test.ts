import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

const css = readFileSync(new URL('../styles/global.css', import.meta.url), 'utf8');

describe('js-only controls', () => {
  // `display: revert` turned the glossary's block label back into an inline one, so the
  // letter chips overlapped the search bar. Shown controls must keep their own display.
  test('are only hidden, never given a display of their own once shown', () => {
    expect(css).toMatch(/html:not\(\.js\) \.js-only\s*{\s*display: none !important;/);
    expect(css).not.toMatch(/\.js \.js-only/);
  });
});
