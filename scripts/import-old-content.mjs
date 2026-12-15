#!/usr/bin/env node
/**
 * One-time import of the old site's Markdown into `ar/<section>/` and `en/<section>/`.
 *
 *   node scripts/import-old-content.mjs arodoo_old
 *
 * The old files have no front matter. This adds `title`, `description` and, where the other
 * language has the same entry, `translation`; drops the Arabic `-2` copies; rewrites links to
 * the old `.html` pages into this site's routes; copies the images the content uses into
 * `public/images/cms/`. Re-running overwrites the imported files.
 */
import fs from 'node:fs';
import path from 'node:path';

const SECTIONS = ['articles', 'glossary', 'industries', 'products', 'docs', 'tools', 'vs'];
/** Sections whose entries share a slug across the languages. */
const PAIRED_BY_SLUG = new Set(['industries', 'products', 'docs', 'tools', 'vs']);
/** Article pairs the old site never linked, found by their shared slug or image. */
const ARTICLE_PAIRS = [
  ['difference-between-capex-and-opex', 'difference-between-capex-and-opex'],
  ['القيود-اليومية', 'manual-journals'],
];
/** Old page names that moved. */
const PAGE_RENAMES = { demo: 'register', zatca: 'e-invoicing', index: '' };

const src = process.argv[2];
if (!src) {
  console.error('usage: node scripts/import-old-content.mjs <old-site-dir>');
  process.exit(1);
}
const root = process.cwd();

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const full = path.join(dir, d.name);
    return d.isDirectory() ? walk(full) : d.name.endsWith('.md') ? [full] : [];
  });
}

/** `/en/pricing` style path of this site for an old site path such as `/ar/demo.html`. */
function sitePath(oldPath, lang) {
  let p = oldPath.replace(/\.html$/, '').replace(/\/index$/, '/');
  let target = lang;
  const m = /^\/(ar|en)(\/.*|$)/.exec(p);
  if (m) {
    target = m[1];
    p = m[2] || '/';
  }
  const segs = p.split('/').filter(Boolean).map((s) => (s in PAGE_RENAMES ? PAGE_RENAMES[s] : s)).filter(Boolean);
  const local = `/${segs.join('/')}${segs.length ? '/' : ''}`;
  return target === 'ar' ? local : `/en${local}`;
}

const images = new Set();

function rewrite(body, lang, section, slug) {
  // The old URL of this page: /<lang>/<section>/<slug>.html
  const base = `/${lang}/${section}/${slug}`;
  return (
    body
      // Decorative inline SVG arrows.
      .replace(/!\[[^\]]*\]\(data:[^)]*\)/g, '')
      // YouTube embeds become links (no frame-src in the CSP).
      .replace(/<iframe[^>]*src="([^"]+)"[^>]*>\s*<\/iframe>/g, (_, url) => {
        const id = /(?:embed\/|v=)([\w-]{6,})/.exec(url)?.[1];
        const href = id ? `https://www.youtube.com/watch?v=${id}` : url;
        return `[${lang === 'ar' ? '▶ شاهد على يوتيوب' : '▶ Watch on YouTube'}](${href})`;
      })
      .replace(/\]\(([^)\s]+)\)/g, (all, href) => {
        if (/^https?:\/\/(www\.)?arodoo\.com\/?/.test(href)) {
          return `](${sitePath(new URL(href).pathname, lang)})`;
        }
        if (/^(https?:|mailto:|tel:|data:)/.test(href)) return all;
        if (href === '#demo') return `](${sitePath('/demo', lang)})`;
        if (href.startsWith('#')) return all;
        const [p] = href.split(/[?#]/);
        const resolved = path.posix.resolve(path.posix.dirname(base), p);
        if (resolved.startsWith('/images/')) {
          images.add(resolved);
          return `](${resolved})`;
        }
        return `](${sitePath(resolved, lang)})`;
      })
  );
}

function plain(md) {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`#>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function clip(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max / 2)).trim()}…`;
}

function frontMatter(body, slug) {
  const lines = body.split('\n');
  const h1 = lines.findIndex((l) => /^#\s+\S/.test(l));
  const first = lines.findIndex((l) => l.trim() !== '');
  const h2 = lines.find((l) => /^##\s+\S/.test(l));
  let title;
  if (h1 !== -1) {
    title = plain(lines[h1].replace(/^#\s+/, ''));
    lines.splice(h1, 1);
  } else if (first !== -1 && /^##\s+\S/.test(lines[first])) {
    // An opening H2 is the page's title; keeping it would repeat the H1.
    title = plain(lines[first].replace(/^##\s+/, ''));
    lines.splice(first, 1);
  } else if (h2) {
    title = plain(h2.replace(/^##\s+/, ''));
  } else {
    title = slug.split('/').pop().replace(/-/g, ' ');
  }
  const rest = lines.join('\n');
  const paragraph = rest
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .find((b) => b && !/^(#|\||-|\*|\d+\.|!\[|<)/.test(b));
  const description = clip(plain(paragraph ?? title), 160) || title;
  return { title, description, body: rest.replace(/^\s+/, '') };
}

/** entries[lang][section] = Map(slug -> body) */
const entries = { ar: {}, en: {} };
let skipped = 0;
for (const lang of ['ar', 'en']) {
  for (const section of SECTIONS) {
    const dir = path.join(src, lang, section);
    const map = new Map();
    for (const file of walk(dir)) {
      const slug = path.relative(dir, file).replace(/\.md$/, '').split(path.sep).join('/');
      if (slug.endsWith('-2') && fs.existsSync(path.join(dir, `${slug.slice(0, -2)}.md`))) {
        skipped++;
        continue;
      }
      map.set(slug, fs.readFileSync(file, 'utf8'));
    }
    entries[lang][section] = map;
  }
}

const translations = { ar: {}, en: {} };
for (const section of SECTIONS) {
  translations.ar[section] = new Map();
  translations.en[section] = new Map();
  if (PAIRED_BY_SLUG.has(section)) {
    for (const slug of entries.ar[section].keys()) {
      if (entries.en[section].has(slug)) {
        translations.ar[section].set(slug, slug);
        translations.en[section].set(slug, slug);
      }
    }
  }
}
for (const [ar, en] of ARTICLE_PAIRS) {
  if (entries.ar.articles.has(ar) && entries.en.articles.has(en)) {
    translations.ar.articles.set(ar, en);
    translations.en.articles.set(en, ar);
  }
}

/** The docs' sidebar labels and order, from the old docs page (`dist/<lang>/docs.html`). */
const docsNav = { ar: new Map(), en: new Map() };
for (const lang of ['ar', 'en']) {
  const file = path.join(src, 'dist', lang, 'docs.html');
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  for (const [, slug, inner] of html.matchAll(/<a[^>]*href="[^"]*?docs\/(technical[\w/-]*)\.html"[^>]*>([\s\S]*?)<\/a>/g)) {
    if (docsNav[lang].has(slug)) continue;
    const name = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (name) docsNav[lang].set(slug, { name, order: docsNav[lang].size + 1 });
  }
}

/** The old site renamed ميزان to ارودو with a blind replace, which also turned ميزانية (budget) into ارودوية. */
const fixArabic = (text) => text.replace(/ارودوي/g, 'ميزاني');

/**
 * The card name, summary and order of the products and industries, from the old home page
 * (`dist/<lang>.html`), whose cards link to `products/<slug>.html` and `industries/<slug>.html`.
 */
const cards = { ar: new Map(), en: new Map() };
for (const lang of ['ar', 'en']) {
  const file = path.join(src, 'dist', `${lang}.html`);
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  const decode = (t) =>
    t.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const re = /<a[^>]*href="[^"]*?(products|industries)\/([\w-]+)\.html"[^>]*>([\s\S]*?)<\/a>/g;
  const order = { products: 0, industries: 0 };
  for (const [, section, slug, inner] of html.matchAll(re)) {
    const key = `${section}/${slug}`;
    if (cards[lang].has(key)) continue;
    const text = inner.split(/<[^>]+>/).map((t) => decode(t.replace(/\s+/g, ' ').trim())).filter(Boolean);
    const [name, summary] = lang === 'ar' ? text.map(fixArabic) : text;
    cards[lang].set(key, { name, summary, order: ++order[section] });
  }
}

const q = (s) => JSON.stringify(s);
for (const lang of ['ar', 'en']) {
  for (const section of SECTIONS) {
    for (const [slug, raw] of entries[lang][section]) {
      const text = lang === 'ar' ? fixArabic(raw) : raw;
      const { title, description, body } = frontMatter(rewrite(text, lang, section, slug), slug);
      const fm = [`title: ${q(title)}`, `description: ${q(description)}`];
      const card =
        section === 'glossary'
          ? // A term's name is its slug ("accrual-basis" → "Accrual basis"); the title is the definition's heading.
            { name: slug.replace(/-/g, ' ').replace(/^\p{Ll}/u, (c) => c.toUpperCase()) }
          : section === 'docs'
            ? docsNav[lang].get(slug)
            : cards[lang].get(`${section}/${slug}`);
      if (card?.name) fm.push(`name: ${q(card.name)}`);
      if (card?.summary) fm.push(`summary: ${q(card.summary)}`);
      if (card?.order) fm.push(`order: ${card.order}`);
      const translation = translations[lang][section].get(slug);
      if (translation) fm.push(`translation: ${q(translation)}`);
      if (section === 'tools' && slug === 'zatca-wave-checker') fm.push('component: wave-checker');
      // The old home page marks these two products with a green top border.
      if (section === 'products' && (slug === 'core' || slug === 'nour-ai')) fm.push('accent: green');
      const out = path.join(root, lang, section, `${slug}.md`);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, `---\n${fm.join('\n')}\n---\n\n${body.trimEnd()}\n`);
    }
    console.log(`${lang}/${section}: ${entries[lang][section].size}`);
  }
}
console.log(`skipped -2 duplicates: ${skipped}`);

let copied = 0;
for (const image of images) {
  const from = path.join(src, 'dist', image);
  const to = path.join(root, 'public', image);
  if (!fs.existsSync(from)) {
    console.warn(`missing image ${image}`);
    continue;
  }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  copied++;
}
console.log(`images copied: ${copied}`);
