# Implementation Plan: Old-Theme Restyle and Content Sections

**Branch**: `feat/001-old-theme-restyle` | **Date**: 2026-10-20 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-old-theme-restyle/spec.md`

## Summary

Bring the current static Astro site up to the look of the old arodoo.com:
- the old tokens, fonts and layouts
- the CSS-animated hero "bloodlines", which follow the reading direction
- the looping business-flow card
- the integrations marquee

Content moves to `ar/<section>` and `en/<section>`. A one-time script imports it from `arodoo_old`, adding frontmatter and dropping the `-2` duplicates. Seven content sections plus pricing, e-invoicing, partners and legal pages are added in both languages.

Progressive-enhancement scripts add modern touches without new dependencies:
- view transitions
- reveal-on-scroll
- card tilt
- Ctrl/⌘ K quick search
- glossary filter
- table of contents and reading progress
- a working ZATCA wave checker (a React island)

Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript, Astro 7, Node 24

**Primary Dependencies**: The existing ones only: Astro, `@astrojs/react` (islands), `@astrojs/sitemap`, `@astrojs/rss`, Tailwind 3, lucide-react. **No new dependencies.**

**Storage**: Markdown files in `ar/` and `en/`, read at build time through content collections with glob loaders

**Testing**: Vitest. Astro container API for pages (`src/test/pages.test.ts`), jsdom and Testing Library for islands, and unit tests for loaders, slugs, pairing and `findWave`

**Target Platform**: Static HTML on Cloudflare Pages; evergreen browsers

**Project Type**: Static marketing website

**Performance Goals**: Lighthouse mobile ≥ 90 (performance and accessibility). JS per page under 15KB gzip, excluding islands. Glossary filter under 100ms.

**Constraints**:
- Static only
- Every page readable without JS
- Reduced motion respected
- RTL-first
- No hex values outside tokens

**Scale/Scope**: About 760 content pages (≈400 ar, ≈360 en) plus about 24 fixed pages

## Constitution Check

`.specify/memory/constitution.md` is still the unfilled template, so the gates come from `.claude/CLAUDE.md`.

| Gate | Status |
|------|--------|
| Static only: no fetch, API, adapter or edge function | ⚠ Quick search lazily `fetch`es a same-origin static JSON file. See Complexity Tracking. Everything else passes, and the old `/api/lead` form is **not** ported. |
| Pages are `.astro` and ship no JS; React only for real interactivity | ⚠ Enhancement scripts are needed for the requested interactions. See Complexity Tracking. Islands: RegisterForm and WaveChecker (a real tool). |
| `VITE_` config only; no hardcoded domain | ✅ Canonical, hreflang and sitemap come from `VITE_SITE_URL`. Content links to `www.arodoo.com` are rewritten to relative links on import. |
| Arabic default, English under `/en/`, `localizedPath()` | ✅ |
| Every string in `en.ts` and `ar.ts` (parity test) | ✅ All new UI copy goes through i18n |
| Every page exists in both languages | ⚠ Relaxed for content entries (spec Q2 = A). Fixed pages still exist in both languages. |
| dga-design skill; tokens only | ✅ The old palette is added as tokens |
| Registration is a `mailto:` request | ✅ Unchanged |
| Each behaviour change ships with a test | ✅ See [contracts/ui.md](contracts/ui.md) |
| Opus review: dependencies, build config, `_headers`, `_redirects` | Required: `astro.config.mjs` (no change expected), `src/content.config.ts`, `public/_redirects` (old `.html` URLs), `public/_headers` (font preload, possibly `frame-src` for YouTube) |

**Post-design re-check**: the same three ⚠ items, all justified below. No unjustified violations remain.

## Project Structure

### Documentation (this feature)

```text
specs/001-old-theme-restyle/
├── plan.md  research.md  data-model.md  quickstart.md
├── contracts/{routes.md, ui.md}
└── tasks.md            # next: /speckit-tasks
```

### Source Code (repository root)

```text
ar/ en/                          # NEW content root (replaces content/)
  articles/ glossary/ industries/ products/ docs/technical/ tools/ vs/ pages/
scripts/import-old-content.mjs   # NEW one-time importer (dedupe, frontmatter, link and image rewrite)
public/
  fonts/                         # NEW Plex Sans, Plex Sans Arabic, Riyal
  images/cms/                    # NEW old article images
  _redirects  _headers           # UPDATED (Opus review)
src/
  content.config.ts              # one collection per section, glob '{ar,en}/<section>/**/*.md'
  utils/
    content.ts                   # replaces Articles.ts: lang, slug, url, pairing, validation
    sections.ts                  # section registry
    zatcaWaves.ts                # wave data + findWave
  i18n/{en,ar}.ts                # nav, sections, home, pricing, e-invoicing, partners, search, toc
  styles/global.css  tailwind.config.mjs   # old tokens + dark values, keyframes
  scripts/                       # NEW progressive enhancement, bundled by Astro
    motion.ts                    # reveal, tilt, cursor glow, counters, flow-step cycle
    search.ts                    # Ctrl/⌘K dialog (lazy-loads the index)
    toc.ts                       # scroll-spy + reading progress
    glossary.ts                  # live filter
  templates/
    Base.astro                   # fonts, view transitions, cursor glow, search dialog
    ContentLayout.astro          # article, doc and term page: TOC, progress, hreflang
    DocsLayout.astro             # sidebar tree
  partials/
    Navbar.astro  Footer.astro   # old nav and footer, mobile drawer
    home/ Hero.astro (bloodlines + FlowCard) Sectors.astro Products.astro
          Integrations.astro (marquee + timeline) PricingTeaser.astro Demo.astro
    WaveChecker.tsx              # NEW island
  pages/[...lang]/
    index  pricing  e-invoicing  partners  register  terms  privacy
    products/{index,[slug]}  industries/{index,[slug]}
    articles/{index,page/[page],[slug],rss.xml}
    glossary/{index,[slug]}  docs/{index,[...path]}  tools/{index,[slug]}  vs/[slug]
    search.json.ts
  test/                          # pages, content, i18n parity, motion contracts, wave checker
```

**Structure Decision**: Keep the single Astro project at the root. The content root moves from `content/articles` to `ar/` and `en/`, as the user asked. `content/` is deleted after the import. Haiku (the `frontend` agent) can take the bounded pieces: section pages, i18n copy, partials, tests. Opus owns the importer, `content.config.ts`, `content.ts`, the redirects and headers, and the final review.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Small enhancement scripts on `.astro` pages (relaxes "pages ship no JS") | The user explicitly asked for JS interactions: tilt, reveal, search, filter, TOC, flow cycle | CSS-only can't do search, filter or scroll-spy. React islands for each would ship far more JS. **Approved 2026-10-20; CLAUDE.md amended.** |
| Same-origin `fetch('/search.json')` for quick search | Fetching the index lazily keeps about 25KB off every page | Inlining the index in every page costs about 25KB × 780 pages, and dropping quick search loses a requested modern feature. **Needs user approval.** If refused, the fallback is a search page that renders the full list and filters it like the glossary. |
| Entries in only one language | Q2 = A: publish all content | Holding back 12+ articles until they are translated loses content the user wants live |
