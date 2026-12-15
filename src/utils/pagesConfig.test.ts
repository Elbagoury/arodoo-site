/**
 * Cloudflare Pages configuration in `public/`, which Astro copies into `dist` unchanged.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

const publicDir = path.resolve(__dirname, '../../public');
const read = (name: string) => fs.readFileSync(path.join(publicDir, name), 'utf8');
const rules = (source: string) =>
  source
    .split('\n')
    .filter((line) => line.trim() !== '' && !line.startsWith('#'))
    .map((line) => line.trim().split(/\s+/));

describe('Cloudflare Pages configuration', () => {
  test('the old sitemap and blog addresses move permanently in one hop, and there is no SPA fallback', () => {
    expect(rules(read('_redirects')).slice(0, 7)).toEqual([
      ['/sitemap.xml', '/sitemap-index.xml', '301'],
      ['/blog/rss.en.xml', '/en/articles/rss.xml', '301'],
      ['/blog/rss.xml', '/articles/rss.xml', '301'],
      ['/blog', '/articles/', '301'],
      ['/blog/page/:page', '/articles/page/:page/', '301'],
      ['/blog/:slug', '/articles/:slug/', '301'],
      ['/blog/*', '/articles/:splat', '301'],
    ]);
  });

  test('the old arodoo.com addresses move to the new pages, Arabic losing its /ar prefix', () => {
    const moves = new Map(rules(read('_redirects')).map(([from, to]) => [from, to]));
    const pages = path.resolve(__dirname, '../pages/[...lang]');

    expect(moves.get('/ar/pricing.html')).toBe('/pricing/');
    expect(moves.get('/en/glossary.html')).toBe('/en/glossary/');
    expect(moves.get('/ar/zatca.html')).toBe('/e-invoicing/');
    expect(moves.get('/en/demo.html')).toBe('/en/register/');
    expect(moves.get('/ar/*')).toBe('/:splat');
    // Every named target is a route this site builds.
    for (const [from, to] of moves) {
      if (!from.endsWith('.html') || to === '/' || to === '/en/') continue;
      const name = to.replace(/^\/en/, '').replace(/\//g, '');
      const route = ['.astro', '/index.astro'].some((ext) => fs.existsSync(path.join(pages, name + ext)));
      const markdown = fs.existsSync(path.resolve(__dirname, `../../ar/pages/${name}.md`));
      expect(route || markdown, `${from} → ${to}`).toBe(true);
    }
  });

  test('fingerprinted assets are cached for a year and every response has security headers', () => {
    const headers = read('_headers');
    expect(headers).toMatch(/^\/_astro\/\*\n {2}Cache-Control: public, max-age=31536000, immutable$/m);
    expect(headers).toMatch(/^\/\*\n(?: {2}.+\n)*? {2}X-Content-Type-Options: nosniff$/m);
    expect(headers).toContain('  X-Frame-Options: DENY');
  });
});
