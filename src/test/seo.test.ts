/**
 * What search engines and feed readers get once the site's address is configured
 * (`VITE_SITE_URL`): canonical and alternate-language links, and the RSS feeds.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { getContainerRenderer as reactRenderer } from '@astrojs/react/container-renderer';
import { JSDOM } from 'jsdom';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import ArticlePage from '../pages/[...lang]/articles/[slug].astro';
import NotFound from '../pages/404.astro';
import * as feed from '../pages/[...lang]/articles/rss.xml';
import { getEntries } from '../utils/content';

vi.mock('../utils/AppConfig', () => ({ SITE_URL: 'https://arodoo.test', CONTACT_EMAIL: '' }));

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ renderers: await loadRenderers([reactRenderer()]) });
});

type Page = Parameters<AstroContainer['renderToString']>[0];

async function head(page: unknown, path: string, params: Record<string, string | undefined>, props?: Record<string, unknown>) {
  const html = await container.renderToString(page as Page, {
    request: new Request(`https://arodoo.test${path}`),
    params,
    props,
  });
  const { document } = new JSDOM(html).window;
  const attr = (selector: string, name = 'href') =>
    [...document.querySelectorAll(selector)].map((element) => element.getAttribute(name));
  return { attr };
}

describe('with VITE_SITE_URL set', () => {
  test('an article names its canonical address and its version in each language', async () => {
    const entry = (await getEntries('articles', 'en')).find((article) => article.slug === 'welcome');
    const { attr } = await head(ArticlePage, '/en/articles/welcome/', { lang: 'en', slug: 'welcome' }, { entry });

    expect(attr('link[rel="canonical"]')).toEqual(['https://arodoo.test/en/articles/welcome/']);
    expect(attr('link[rel="alternate"][hreflang="ar"]:not([type])')).toEqual(['https://arodoo.test/articles/welcome/']);
    expect(attr('link[rel="alternate"][hreflang="en"]:not([type])')).toEqual(['https://arodoo.test/en/articles/welcome/']);
    expect(attr('link[rel="alternate"][hreflang="x-default"]')).toEqual(['https://arodoo.test/articles/welcome/']);
    expect(attr('meta[property="og:url"]', 'content')).toEqual(['https://arodoo.test/en/articles/welcome/']);
    expect(attr('link[type="application/rss+xml"]')).toEqual(['/articles/rss.xml', '/en/articles/rss.xml']);
  });

  test('an entry in one language names no other-language version', async () => {
    const entry = (await getEntries('articles', 'ar')).find((article) => !article.counterpart)!;
    const path = `/articles/${entry.slug}/`;
    const { attr } = await head(ArticlePage, encodeURI(path), { slug: entry.slug }, { entry });

    expect(attr('link[rel="alternate"][hreflang="en"]:not([type])')).toEqual([]);
    expect(attr('link[rel="alternate"][hreflang="ar"]:not([type])')).toEqual([`https://arodoo.test${encodeURI(path)}`]);
  });

  test('the not-found page claims no address', async () => {
    const { attr } = await head(NotFound, '/404/', {});

    expect(attr('link[rel="canonical"]')).toEqual([]);
    expect(attr('meta[name="robots"]', 'content')).toEqual(['noindex']);
  });

  test('a feed is written per language, with absolute links to the articles', async () => {
    expect(feed.getStaticPaths()).toEqual([{ params: { lang: 'en' } }, { params: { lang: undefined } }]);

    const response = await feed.GET({ params: { lang: 'en' } } as unknown as Parameters<typeof feed.GET>[0]);
    const xml = await response.text();

    expect(xml).toContain('<title>Welcome to Arodoo articles</title>');
    expect(xml).toContain('<link>https://arodoo.test/en/articles/welcome/</link>');
    expect(xml).toContain('<language>en</language>');
  });
});
