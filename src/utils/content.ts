/**
 * The content entries: their language, slug and URL, the link between the two languages of
 * an entry, and the docs tree.
 *
 * Files live at `<lang>/<section>/<slug>.md`. An entry may exist in one language only; when it
 * exists in both, each file names the other in `translation`, and both must agree. Anything
 * inconsistent throws, which fails the build.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Section } from '../content.config';
import { DEFAULT_LANGUAGE, LANGUAGES, isLanguageCode, localizedPath, type LanguageCode } from '../i18n';

export type { Section } from '../content.config';

/** Words of letters and digits in any script, joined by "-", optionally nested with "/". */
const SLUG = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*(?:\/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*)*$/u;
/** `/articles/page/N/` is the listing and `/articles/rss.xml` the feed. */
const RESERVED = new Set(['page', 'rss']);

/** Articles per listing page. */
export const PAGE_SIZE = 12;

export interface EntryData {
  title: string;
  description: string;
  /** A card's short name, where the title is longer (products, glossary terms). */
  name?: string;
  translation?: string;
  draft?: boolean;
  order?: number;
  date?: string;
  cover?: string;
  coverAlt?: string;
}

/** The shape `indexEntries` needs from a collection entry, so it can be tested without Astro. */
export interface RawEntry {
  id: string;
  data: EntryData;
}

export interface Entry<R extends RawEntry = RawEntry> {
  section: Section;
  language: LanguageCode;
  /** The URL segment(s) after the section: `welcome`, `technical/sales/customers`. */
  slug: string;
  url: string;
  /** The same entry in the other language, when it exists. */
  counterpart?: Entry<R>;
  raw: R;
  data: R['data'];
}

/** `/glossary/` in `language`; article listing page N is `/articles/page/N/`. */
export function sectionPath(section: Section, language: LanguageCode, page = 1): string {
  return localizedPath(page <= 1 ? `/${section}/` : `/${section}/page/${page}/`, language);
}

/** `/glossary/<slug>/`; pages (terms, privacy…) sit at the root: `/terms/`. */
export function entryPath(section: Section, slug: string, language: LanguageCode): string {
  return localizedPath(section === 'pages' ? `/${slug}/` : `/${section}/${slug}/`, language);
}

/** RSS feed per language. */
export function feedPath(language: LanguageCode): string {
  return localizedPath('/articles/rss.xml', language);
}

const other = (language: LanguageCode): LanguageCode => LANGUAGES.find((code) => code !== language) ?? DEFAULT_LANGUAGE;

/** Where the language switch on `entry` goes: its counterpart, else the other language's section listing. */
export function counterpartPath(entry: Entry): string {
  return entry.counterpart?.url ?? sectionPath(entry.section, other(entry.language));
}

function compare(section: Section, language: LanguageCode) {
  return (a: Entry, b: Entry): number => {
    if (section === 'articles' && a.data.date !== b.data.date) {
      // Newest first; undated entries after dated ones.
      return (b.data.date ?? '').localeCompare(a.data.date ?? '');
    }
    const order = (a.data.order ?? Infinity) - (b.data.order ?? Infinity);
    if (order !== 0 && !Number.isNaN(order)) return order;
    return displayName(a).localeCompare(displayName(b), language);
  };
}

/** The name a listing shows: the short `name` when there is one, else the title. */
export function displayName(entry: Entry): string {
  return entry.data.name ?? entry.data.title;
}

/**
 * The letter a glossary term is filed under: its first letter, with the Arabic article "ال"
 * and the hamza forms of alef ignored, as in an Arabic dictionary; capitals in English.
 */
export function glossaryLetter(name: string): string {
  const word = name.trim().replace(/^ال(?=\p{L}{2})/u, '');
  const first = [...word][0] ?? '#';
  return first.replace(/[أإآٱ]/, 'ا').toLocaleUpperCase('en');
}

/**
 * Validate and link the entries of one section, sorted per language. Drafts are left out.
 */
export function indexEntries<R extends RawEntry>(section: Section, raws: readonly R[]): Record<LanguageCode, Entry<R>[]> {
  const byLanguage = Object.fromEntries(LANGUAGES.map((code) => [code, new Map<string, Entry<R>>()])) as Record<
    LanguageCode,
    Map<string, Entry<R>>
  >;

  for (const raw of raws) {
    const file = `${raw.id}.md`;
    const [language, folder, ...rest] = raw.id.split('/');
    const slug = rest.join('/');
    if (!isLanguageCode(language) || folder !== section || slug === '') {
      throw new Error(`${file}: ${section} entries are {${LANGUAGES.join(',')}}/${section}/<slug>.md`);
    }
    if (!SLUG.test(slug)) throw new Error(`${file}: a slug is words joined by "-" (letters and digits only)`);
    if (RESERVED.has(slug.split('/')[0]!)) throw new Error(`${file}: "${slug}" is a reserved path under /${section}`);
    if (raw.data.cover && !raw.data.coverAlt) throw new Error(`${file}: a cover needs "coverAlt"`);
    if (raw.data.draft) continue;
    byLanguage[language].set(slug, {
      section,
      language,
      slug,
      url: entryPath(section, slug, language),
      raw,
      data: raw.data,
    });
  }

  for (const language of LANGUAGES) {
    const mirror = other(language);
    for (const entry of byLanguage[language].values()) {
      const target = entry.data.translation;
      if (!target) continue;
      const file = `${language}/${section}/${entry.slug}.md`;
      const counterpart = byLanguage[mirror].get(target);
      if (!counterpart) throw new Error(`${file}: translation "${target}" has no ${mirror}/${section}/${target}.md`);
      if (counterpart.data.translation !== entry.slug) {
        throw new Error(`${file}: ${mirror}/${section}/${target}.md must name "${entry.slug}" as its translation`);
      }
      entry.counterpart = counterpart;
    }
  }

  return Object.fromEntries(
    LANGUAGES.map((code) => [code, [...byLanguage[code].values()].sort(compare(section, code))]),
  ) as Record<LanguageCode, Entry<R>[]>;
}

export type SectionEntry<S extends Section> = Entry<CollectionEntry<S>>;

const cache = new Map<Section, Promise<Record<LanguageCode, Entry[]>>>();

/** The entries of `section` in `language`, sorted for its listing. */
export async function getEntries<S extends Section>(section: S, language: LanguageCode): Promise<SectionEntry<S>[]> {
  if (!cache.has(section)) {
    cache.set(
      section,
      getCollection(section).then((raws) => indexEntries(section, raws as unknown as RawEntry[])),
    );
  }
  return (await cache.get(section)!)[language] as unknown as SectionEntry<S>[];
}

/** One static path per entry and language, for a `[...lang]/<section>/[...slug]` route. */
export async function entryPaths<S extends Section>(section: S) {
  const paths = await Promise.all(
    LANGUAGES.map(async (language) =>
      (await getEntries(section, language)).map((entry) => ({
        params: { lang: language === DEFAULT_LANGUAGE ? undefined : language, slug: entry.slug },
        props: { entry },
      })),
    ),
  );
  return paths.flat();
}

export interface DocsNode {
  entry?: Entry;
  slug: string;
  children: DocsNode[];
}

/** The docs as a tree by path: `technical/sales/customers` sits under `technical/sales`. */
export function docsTree(entries: readonly Entry[]): DocsNode[] {
  const nodes = new Map<string, DocsNode>();
  const node = (slug: string): DocsNode => {
    let found = nodes.get(slug);
    if (!found) {
      found = { slug, children: [] };
      nodes.set(slug, found);
      const parent = slug.includes('/') ? slug.slice(0, slug.lastIndexOf('/')) : '';
      (parent ? node(parent).children : roots).push(found);
    }
    return found;
  };
  const roots: DocsNode[] = [];
  for (const entry of entries) node(entry.slug).entry = entry;
  return roots;
}
