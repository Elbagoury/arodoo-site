/**
 * The content: one collection per section, read from `ar/<section>/` and `en/<section>/` at
 * the repository root. The id is the path without the extension: `ar/glossary/أساس-الاستحقاق`.
 *
 * Each file starts with YAML front matter:
 *
 *   ---
 *   title: The page title
 *   description: One sentence for listings, search results and feeds (160 characters at most).
 *   translation: the-slug-in-the-other-language   (optional; the other file must point back)
 *   ---
 *
 * The rules that span files (slugs, translations that point back) are checked in
 * `src/utils/content.ts`, which fails the build when one is broken.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const SECTIONS = ['articles', 'glossary', 'industries', 'products', 'docs', 'tools', 'vs', 'pages'] as const;
export type Section = (typeof SECTIONS)[number];

const shared = {
  title: z.string().min(1),
  description: z.string().min(1).max(160),
  translation: z.string().min(1).optional(),
  draft: z.boolean().default(false),
  order: z.number().optional(),
};

/** A card's short name and line, where a listing needs something shorter than the title. */
const card = {
  name: z.string().min(1).optional(),
  summary: z.string().min(1).optional(),
};

function loader(section: Section) {
  return glob({
    pattern: `{ar,en}/${section}/**/*.md`,
    base: '.',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  });
}

const articles = defineCollection({
  loader: loader('articles'),
  schema: z.object({
    ...shared,
    // YAML reads an unquoted 2026-10-20 as a date; the site works with the calendar day.
    date: z.coerce
      .date()
      .transform((date) => date.toISOString().slice(0, 10))
      .optional(),
    cover: z.string().startsWith('/').optional(),
    coverAlt: z.string().min(1).optional(),
  }),
});

const plain = (section: Section) => defineCollection({ loader: loader(section), schema: z.object(shared) });

export const collections = {
  articles,
  glossary: defineCollection({ loader: loader('glossary'), schema: z.object({ ...shared, ...card }) }),
  docs: defineCollection({ loader: loader('docs'), schema: z.object({ ...shared, ...card }) }),
  vs: plain('vs'),
  pages: plain('pages'),
  industries: defineCollection({
    loader: loader('industries'),
    schema: z.object({ ...shared, ...card, icon: z.string().optional() }),
  }),
  products: defineCollection({
    loader: loader('products'),
    schema: z.object({
      ...shared,
      ...card,
      icon: z.string().optional(),
      accent: z.enum(['green', 'gold', 'blue', 'grey']).optional(),
    }),
  }),
  tools: defineCollection({
    loader: loader('tools'),
    schema: z.object({ ...shared, component: z.enum(['wave-checker']).optional() }),
  }),
};
