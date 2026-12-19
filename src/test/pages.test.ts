/**
 * The pages as a visitor gets them: each `.astro` page rendered to HTML by Astro's container
 * API, with the real translations and content, and queried by role and text.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { getContainerRenderer as reactRenderer } from '@astrojs/react/container-renderer';
import { within } from '@testing-library/dom';
import { JSDOM } from 'jsdom';
import { beforeAll, describe, expect, test } from 'vitest';
import NotFound from '../pages/404.astro';
import Home from '../pages/[...lang]/index.astro';
import Register from '../pages/[...lang]/register.astro';
import Pricing from '../pages/[...lang]/pricing.astro';
import Search from '../pages/[...lang]/search.astro';
import EInvoicing from '../pages/[...lang]/e-invoicing.astro';
import ArticleListing from '../pages/[...lang]/articles/index.astro';
import ArticlePage from '../pages/[...lang]/articles/[slug].astro';
import GlossaryListing from '../pages/[...lang]/glossary/index.astro';
import GlossaryTerm from '../pages/[...lang]/glossary/[slug].astro';
import DocsIndex from '../pages/[...lang]/docs/index.astro';
import DocsPage from '../pages/[...lang]/docs/[...slug].astro';
import Industries from '../pages/[...lang]/industries/index.astro';
import Products from '../pages/[...lang]/products/index.astro';
import Tools from '../pages/[...lang]/tools/index.astro';
import ToolPage from '../pages/[...lang]/tools/[slug].astro';
import { ar, en } from '../i18n';
import { getEntries } from '../utils/content';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create({ renderers: await loadRenderers([reactRenderer()]) });
});

type Page = Parameters<AstroContainer['renderToString']>[0];

/** Render `page` at `path` and return its document. */
async function visit(page: unknown, path: string, options: { params?: Record<string, string>; props?: Record<string, unknown> } = {}) {
  const lang = path.startsWith('/en/') ? 'en' : undefined;
  const html = await container.renderToString(page as Page, {
    request: new Request(`https://arodoo.test${encodeURI(path)}`),
    params: { lang, ...options.params },
    props: options.props,
  });
  const { document } = new JSDOM(html).window;
  return { document, screen: within(document.body) };
}

const href = (element: HTMLElement) => element.getAttribute('href');
const entry = async (section: Parameters<typeof getEntries>[0], language: 'ar' | 'en', slug: string) =>
  (await getEntries(section, language)).find((item) => item.slug === slug)!;

describe('home page', () => {
  test('is Arabic and right to left at /', async () => {
    const { document, screen } = await visit(Home, '/');

    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByRole('heading', { level: 1, name: ar.home.title })).toBeTruthy();
  });

  // Tailwind's text-*xl sizes carry their own tight line height, and a responsive size
  // (sm:text-5xl) overrides a plain leading-* class, so the two Arabic lines touched.
  test('the hero heading keeps loose line spacing at every breakpoint', async () => {
    const { screen } = await visit(Home, '/');
    const sizes = screen.getByRole('heading', { level: 1 }).className.split(/\s+/).filter((c) => /(^|:)text-\dxl/.test(c));

    expect(sizes.length).toBeGreaterThan(0);
    for (const size of sizes) expect(size).toMatch(/\/\[1\.[3-9]\d*\]$/);
  });

  test('is English and left to right at /en/', async () => {
    const { document, screen } = await visit(Home, '/en/');

    expect(document.documentElement.dir).toBe('ltr');
    expect(screen.getByRole('heading', { level: 1, name: en.home.title })).toBeTruthy();
    expect(screen.getAllByRole('link', { name: en.nav.startTrial }).map(href)).toContain('https://cdn.arodoo.com/desktop/Arodoo-Setup.exe');
  });

  test('the hero shows the Arab map as a network, never mirrored, with Riyadh, Cairo and Alexandria as its only offices', async () => {
    for (const path of ['/', '/en/']) {
      const { document } = await visit(Home, path);
      const svg = document.querySelector('h1')!.closest('section')!.querySelector('[data-arab-map]')!;
      expect(svg).toBeTruthy();
      // The same map is the brand mark in the footer.
      expect(document.querySelector('footer [data-arab-map]')).toBeTruthy();
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('class')).not.toContain('scale-x');
      expect(svg.querySelectorAll('[data-country]').length).toBe(21);
      expect([...svg.querySelectorAll('[data-hub]')].map((hub) => hub.getAttribute('data-hub')).sort()).toEqual(['alexandria', 'cairo', 'riyadh']);
      // Every line carries a packet, and no line has zero length.
      const lines = [...svg.querySelectorAll('.arodoo-map-lines path')].map((line) => line.getAttribute('d'));
      expect([...svg.querySelectorAll('.arodoo-map-packets path')].map((packet) => packet.getAttribute('d'))).toEqual(lines);
      for (const line of lines) {
        const [from, to] = line!.slice(1).split('L');
        expect(from).not.toBe(to);
      }
      expect(document.querySelector('[data-bloodlines]')).toBeNull();
    }
  });

  test('under the map, the workflow runs from a new database to reports and KPIs, in each language', async () => {
    for (const [path, t] of [['/', ar], ['/en/', en]] as const) {
      const { screen } = await visit(Home, path);
      const workflow = screen.getByRole('list', { name: t.home.workflowLabel });
      expect(within(workflow).getAllByRole('listitem').map((step) => step.textContent?.trim())).toEqual([
        t.home.workflowStep1,
        t.home.workflowStep2,
        t.home.workflowStep3,
        t.home.workflowStep4,
      ]);
    }
  });

  test('the business flow has its own section after the integrations', async () => {
    const { screen } = await visit(Home, '/en/');
    const integrations = screen.getByRole('heading', { level: 2, name: en.home.integrationsTitle });
    const flow = screen.getByRole('heading', { level: 2, name: en.home.flowSectionTitle });
    expect(integrations.compareDocumentPosition(flow) & 4).toBeTruthy();
    expect(screen.getByText(en.home.flowPoint1)).toBeTruthy();
  });

  test('the business flow is an ordered list of four steps', async () => {
    const { document, screen } = await visit(Home, '/en/');
    const flow = document.querySelector<HTMLElement>('[data-flow]')!;

    expect(within(flow).getByRole('heading', { level: 3, name: en.home.flowHeading })).toBeTruthy();
    const steps = within(flow).getAllByRole('listitem');
    expect(steps).toHaveLength(4);
    expect(steps[1]!.textContent).toContain(en.home.flowStep2);
    expect(screen.getByText(en.home.flowLive)).toBeTruthy();
  });

  test('shows the industries, products, integrations, pricing and demo in order', async () => {
    const { screen } = await visit(Home, '/en/');
    const headings = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent?.trim());

    const order = [en.home.sectorsTitle, en.home.productsTitle, en.home.integrationsTitle, en.home.pricingTitle, en.home.demoTitle];
    expect(order.map((title) => headings.indexOf(title))).toEqual([...order.map((title) => headings.indexOf(title))].sort((a, b) => a - b));
    expect(order.every((title) => headings.includes(title))).toBe(true);
    expect(href(screen.getByRole('link', { name: 'Legal offices' }))).toBe('/en/industries/legal-offices/');
    expect(href(screen.getAllByRole('link', { name: 'Arodoo Core' })[0]!)).toBe('/en/products/core/');
  });

  test('lists the apps, each linking to its product, with a switch to imagine life without arodoo', async () => {
    const { screen } = await visit(Home, '/en/');
    const apps = screen.getByRole('list', { name: en.apps.label });
    expect(within(apps).getAllByRole('listitem')).toHaveLength(18);
    expect(href(within(apps).getByRole('link', { name: en.apps.accounting }))).toBe('/en/products/core/');
    expect(href(within(apps).getByRole('link', { name: en.apps.pos }))).toBe('/en/products/pos/');
    expect(href(within(apps).getByRole('link', { name: en.apps.invoicing }))).toBe('/en/e-invoicing/');
    expect(screen.getByRole('switch', { name: en.apps.without })).toBeTruthy();
    expect(href(screen.getByRole('link', { name: en.apps.viewAll }))).toBe('/en/products/');
  });

  test('the language switch links to the same page in the other language', async () => {
    const arabic = await visit(Home, '/');
    expect(href(arabic.screen.getAllByRole('link', { name: 'English' })[0]!)).toBe('/en/');

    const english = await visit(Home, '/en/');
    expect(href(english.screen.getAllByRole('link', { name: 'العربية' })[0]!)).toBe('/');
  });
});

describe('header and footer', () => {
  test('lead to every section, in the page language', async () => {
    const { screen } = await visit(Home, '/en/');
    const nav = screen.getAllByRole('navigation', { name: en.nav.label })[0]!;

    expect(within(nav).getByRole('button', { name: en.nav.products })).toBeTruthy();
    expect(href(within(nav).getByRole('link', { name: en.nav.pricing }))).toBe('/en/pricing/');
    expect(href(within(nav).getByRole('link', { name: en.nav.eInvoicing }))).toBe('/en/e-invoicing/');
    expect(href(screen.getByRole('link', { name: en.nav.search }))).toBe('/en/search/');
    expect(screen.getByRole('button', { name: en.nav.menu })).toBeTruthy();

    const resources = within(screen.getByRole('navigation', { name: en.footer.resources }));
    expect(resources.getAllByRole('link').map(href)).toEqual(['/en/articles/', '/en/glossary/', '/en/docs/', '/en/tools/', '/en/e-invoicing/']);
  });

  test('the resources menu describes each section, and the home title names the tagline', async () => {
    const english = await visit(Home, '/en/');
    const articles = english.document.querySelector('#nav-resources a[href="/en/articles/"]')!;
    expect(articles.textContent).toContain(en.sections.articlesDescription);

    const arabic = await visit(Home, '/');
    expect(arabic.document.title).toBe('ارودو | نظام محاسبي عربي');
    expect(arabic.document.querySelector('#nav-resources a[href="/articles/"]')!.textContent).toContain(ar.sections.articlesDescription);
  });

  test('the footer gives both office addresses in the page language', async () => {
    for (const [path, t] of [['/', ar], ['/en/', en]] as const) {
      const { document } = await visit(Home, path);
      const lines = [...document.querySelectorAll('footer address p')].map((p) => p.textContent?.trim());
      expect(lines).toEqual([t.footer.addressRiyadh, t.footer.addressAlexandria]);
    }
  });
});

describe('articles', () => {
  test('the listing links each article in the page language', async () => {
    const { document, screen } = await visit(ArticleListing, '/en/articles/');

    expect(document.title).toBe('Articles | Arodoo');
    expect(screen.getByRole('heading', { level: 1, name: 'Articles' })).toBeTruthy();
    expect(href(screen.getByRole('link', { name: 'Welcome to Arodoo articles' }))).toBe('/en/articles/welcome/');
  });

  test('an article shows its title, date, contents and body', async () => {
    const article = await entry('articles', 'ar', 'welcome');
    const { document, screen } = await visit(ArticlePage, '/articles/welcome/', { params: { slug: 'welcome' }, props: { entry: article } });

    expect(screen.getByRole('heading', { level: 1, name: 'مرحبًا بك في مقالات ارودو' })).toBeTruthy();
    expect(document.querySelector('time')?.getAttribute('datetime')).toBe('2026-10-20');
    expect(screen.getByRole('heading', { level: 2, name: 'ما الذي ستجده هنا' })).toBeTruthy();
    expect(href(within(screen.getByRole('navigation', { name: ar.content.breadcrumb })).getByRole('link', { name: ar.sections.articles }))).toBe('/articles/');
    expect(document.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('article');
  });

  test('an article in one language switches to the other language listing', async () => {
    const article = await entry('articles', 'ar', 'نقطة-التعادل');
    expect(article.counterpart).toBeUndefined();
    const { screen } = await visit(ArticlePage, `/articles/${article.slug}/`, { params: { slug: article.slug }, props: { entry: article } });

    expect(href(screen.getAllByRole('link', { name: 'English' })[0]!)).toBe('/en/articles/');
    expect(screen.getByText(ar.content.otherLanguage.replace('{language}', 'العربية'))).toBeTruthy();
  });

  test('a long article has a table of contents of its sections', async () => {
    const article = await entry('articles', 'en', 'manual-journals');
    const { screen } = await visit(ArticlePage, '/en/articles/manual-journals/', { params: { slug: article.slug }, props: { entry: article } });
    const toc = screen.getAllByRole('navigation', { name: en.content.toc });

    expect(toc.length).toBeGreaterThan(0);
    expect(within(toc[0]!).getAllByRole('link').length).toBeGreaterThan(1);
    expect(href(screen.getAllByRole('link', { name: 'العربية' })[0]!)).toBe('/articles/القيود-اليومية/');
  });
});

describe('glossary', () => {
  test('groups the terms by letter, with chips that jump to each group and a filter', async () => {
    const { screen } = await visit(GlossaryListing, '/en/glossary/');
    const letters = within(screen.getByRole('navigation', { name: en.glossary.letters }));

    expect(screen.getByRole('heading', { level: 1, name: en.sections.glossary })).toBeTruthy();
    expect(href(letters.getByRole('link', { name: 'A' }))).toBe('#letter-A');
    expect(screen.getByRole('heading', { level: 2, name: /^A/ })).toBeTruthy();
    expect(screen.getByRole('searchbox', { name: en.glossary.filterLabel })).toBeTruthy();
    expect(href(screen.getByRole('link', { name: 'Accrual basis' }))).toBe('/en/glossary/accrual-basis/');
  });

  test('a listing carries the Arab map beside its title as the brand mark', async () => {
    const { document } = await visit(GlossaryListing, '/en/glossary/');
    const header = document.querySelector('h1')!.closest('[data-reveal]')!;
    expect(header.querySelector('[data-arab-map]')?.getAttribute('aria-hidden')).toBe('true');
  });

  test('a term shows its definition and its neighbours', async () => {
    const term = await entry('glossary', 'ar', 'أساس-الاستحقاق');
    const { screen } = await visit(GlossaryTerm, `/glossary/${term.slug}/`, { params: { slug: term.slug }, props: { entry: term } });

    expect(screen.getByRole('heading', { level: 1, name: term.data.title })).toBeTruthy();
    expect(screen.getByText(ar.content.nextPage)).toBeTruthy();
  });
});

describe('docs', () => {
  test('the overview has the sidebar and a card per module', async () => {
    const { screen } = await visit(DocsIndex, '/en/docs/');
    const sidebar = within(screen.getByRole('navigation', { name: en.sections.docs }));

    expect(screen.getByRole('heading', { level: 1, name: en.sections.docs })).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Sales Module' }).map(href)).toContain('/en/docs/technical/sales/');
    expect(sidebar.getAllByRole('link', { name: 'Customers' }).map(href)).toContain('/en/docs/technical/sales/customers/');
  });

  test('a page marks itself in the sidebar', async () => {
    const page = await entry('docs', 'en', 'technical/sales/customers');
    const { document } = await visit(DocsPage, '/en/docs/technical/sales/customers/', { params: { slug: page.slug }, props: { entry: page } });

    const current = [...document.querySelectorAll('[aria-current="page"]')].map((link) => link.getAttribute('href'));
    expect(current).toContain('/en/docs/technical/sales/customers/');
  });
});

describe('section listings', () => {
  test('industries, products and tools list their entries', async () => {
    expect((await visit(Industries, '/industries/')).screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(9);
    expect((await visit(Products, '/en/products/')).screen.getAllByRole('link', { name: 'Arab AI' }).map(href)).toContain('/en/products/nour-ai/');
    expect(href((await visit(Tools, '/en/tools/')).screen.getByRole('link', { name: /Which wave/ }))).toBe('/en/tools/zatca-wave-checker/');
  });

  test('the wave checker page has the form and the full table', async () => {
    const tool = await entry('tools', 'en', 'zatca-wave-checker');
    const { screen } = await visit(ToolPage, '/en/tools/zatca-wave-checker/', { params: { slug: tool.slug }, props: { entry: tool } });

    expect(screen.getByRole('button', { name: en.wave.check })).toBeTruthy();
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getByRole('rowheader', { name: 'Wave 25' })).toBeTruthy();
  });

  test('e-invoicing explains the phases and lists the waves', async () => {
    const { screen } = await visit(EInvoicing, '/e-invoicing/');
    expect(screen.getByRole('heading', { level: 2, name: ar.wave.title })).toBeTruthy();
    expect(screen.getByRole('rowheader', { name: 'المجموعة 24' })).toBeTruthy();
  });
});

describe('pricing', () => {
  test('shows the plans, a monthly/yearly switch and the questions', async () => {
    const { screen } = await visit(Pricing, '/en/pricing/');

    expect(screen.getByRole('heading', { level: 1, name: en.pricing.title })).toBeTruthy();
    expect(screen.getByRole('radio', { name: en.pricing.monthly })).toHaveProperty('checked', true);
    expect(screen.getByRole('radio', { name: en.pricing.yearly })).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(
      expect.arrayContaining(['Free', 'Pro', 'Advanced', 'Enterprise']),
    );
    expect(screen.getByText('SAR 95')).toBeTruthy();
    expect(screen.getByText(en.pricing.freePriceNote)).toBeTruthy();
    expect(href(screen.getByRole('link', { name: en.pricing.download }))).toBe('https://cdn.arodoo.com/desktop/Arodoo-Setup.exe');
    expect(screen.getByText(en.pricing.freeHighlights[1]!)).toBeTruthy();
    expect(screen.getByText(en.pricing.faq[0]!)).toBeTruthy();
  });
});

describe('search', () => {
  test('lists entries from every section with a filter box', async () => {
    const { screen } = await visit(Search, '/en/search/');

    expect(screen.getByRole('searchbox', { name: en.search.label })).toBeTruthy();
    for (const section of [en.sections.articles, en.sections.glossary, en.sections.docs, en.sections.products]) {
      expect(screen.getByRole('heading', { level: 2, name: section })).toBeTruthy();
    }
  });
});

describe('registration request', () => {
  test('renders the request form in the page language', async () => {
    const { screen } = await visit(Register, '/en/register/');

    expect(screen.getByRole('heading', { level: 1, name: 'Create your workspace' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send request' })).toBeTruthy();
    expect(href(screen.getAllByRole('link', { name: 'العربية' })[0]!)).toBe('/register/');
  });
});

describe('not found', () => {
  test('explains in both languages and links each home page', async () => {
    const { screen } = await visit(NotFound, '/404/');

    expect(screen.getByRole('heading', { level: 1, name: 'الصفحة غير موجودة' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Page not found' })).toBeTruthy();
    expect(href(screen.getByRole('link', { name: 'Back to the home page' }))).toBe('/en/');
  });
});
