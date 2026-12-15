---
description: "Task list for the old-theme restyle and content sections"
---

# Tasks: Old-Theme Restyle and Content Sections

**Input**: Design documents from `/specs/001-old-theme-restyle/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Included. CLAUDE.md requires every behaviour change to ship with a test that asserts visible behaviour (roles, labels, text, navigation).

**Agents**: Tasks marked 🟣 are Opus-only (architecture, build or deploy config, deletion). Every other task can go to the Haiku `frontend` agent. The `reviewer` agent reviews each phase before it is committed.

**Pending user decisions**: The plan's open questions are applied with these defaults. Change them before implementing if needed.
- D1: Enhancement scripts are allowed (CLAUDE.md rule amended in T003).
- D2: Quick search uses a static `/search` page, not a `fetch` (T042). Upgrade to a Ctrl/⌘ K dialog with a `fetch` only if the user approves.
- D3: The brand stays "arodoo"/"ارودو" from the current i18n.
- D4: YouTube iframes become link cards, so `_headers` is unchanged.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [x] T001 🟣 Copy fonts from `arodoo_old/dist/fonts/` (plex-sans-latin-var, plex-sans-arabic-400/600/700, riyal-u20c1 `.woff2`) to `public/fonts/`. Add `@font-face` rules with `font-display: swap` to `src/styles/global.css`. Add a `<link rel="preload">` for the Arabic 400 weight in `src/templates/Base.astro`.
- [x] T002 [P] Copy `arodoo_old/dist/images/cms/*` (327 files) to `public/images/cms/`.
- [x] T003 🟣 Amend the Rules section of `.claude/CLAUDE.md` (D1): "Pages are `.astro`. Content renders without JavaScript; small progressive-enhancement scripts live in `src/scripts/`. React islands only for forms and tools (RegisterForm, WaveChecker)." Also replace "Every page exists in both" with "Every fixed page exists in both languages; content entries publish in whichever language they exist."

## Phase 2: Foundational (blocks all stories)

- [x] T004 🟣 Write `scripts/import-old-content.mjs <srcDir>` (Node stdlib only). It walks `arodoo_old/{ar,en}/{articles,glossary,industries,products,docs,tools,vs}` and skips `*-2.md` when the base file exists. It writes `ar/<section>/<path>.md` and `en/<section>/<path>.md` with frontmatter:
  - `title`: first H1, else first H2, else the slug with `-` turned into spaces. Remove the H1 from the body when it was used.
  - `description`: first paragraph, plain text, at most 160 characters.
  - `translation`: the same slug for industries, products, docs, tools and vs when the counterpart exists. Set it explicitly for the pair `difference-between-capex-and-opex` and for `القيود-اليومية` ↔ `manual-journals`.

  It also rewrites links: `../../images/cms/` → `/images/cms/`; `../../index.html` → `/` (ar) or `/en/` (en); `demo.html` → `register`; `../<x>/<y>.html` inside docs → `/docs/technical/<x>/<y>` (with `/en` for English); `https://www.arodoo.com/` → the localized home. It replaces each YouTube `<iframe>` with a markdown link "▶ watch on YouTube" (D4). At the end it prints counts per section and language, plus the skipped `-2` count (expected 315).
- [x] T005 🟣 Run `node scripts/import-old-content.mjs arodoo_old`. Move `content/articles/welcome/{ar,en}.md` to `ar/articles/welcome.md` and `en/articles/welcome.md`, adding `translation: welcome`. Delete `content/`. Spot-check 5 files per section.
- [x] T006 🟣 Rewrite `src/content.config.ts`: one collection per section (articles, glossary, industries, products, docs, tools, vs, pages), each with `glob({ pattern: '{ar,en}/<section>/**/*.md', base: '.' })`.
  - Shared schema: `title` (string, required, not empty), `description` (string, required, at most 160 characters), `translation` (string, optional), `draft` (boolean, default false).
  - Articles add `date?` (coerced to YYYY-MM-DD), `cover?` (starts with `/`), `coverAlt?` (required when `cover` is set).
  - Docs add `order?` (number). Products add `icon?` and `accent?` (`green` | `gold` | `blue` | `grey`). Industries add `icon?`. Tools add `component?` (`wave-checker`).
- [x] T007 🟣 Create `src/utils/content.ts`, replacing `src/utils/Articles.ts`, and update its imports. It derives `lang`, `section`, `slug` and `url` (`localizedPath(lang, '/<section>/<slug>')`) from the entry id. It validates, and throws at build time on any of these:
  - a slug that does not match `^[\p{L}\p{N}]+(-[\p{L}\p{N}]+)*(/[\p{L}\p{N}]+(-[\p{L}\p{N}]+)*)*$`u
  - a reserved slug (`page`, `rss`)
  - a `translation` that has no counterpart in the same section in the other language, or a counterpart that does not point back
  - a duplicate slug

  It exports `getEntries(section, lang)`, `getCounterpartUrl(entry)` (falls back to the other language's section listing, FR-010) and `docsTree(lang)`. Articles sort by date (newest first), then title. Other sections sort by `order`, then title.
- [x] T008 [P] 🟣 Create `src/utils/sections.ts` with the section registry: key, listing path, entry path, i18n label key, `paginate` (articles: 12), `pairedBySlug`.
- [x] T009 [P] Add the old tokens to `tailwind.config.mjs` and `src/styles/global.css` as CSS variables:
  - Colours: `arodoo-green #004523`, `dark-green #002711`, `light-green #05c169`, `soft-green #cbf1df`, `soft-grey #f8f9fa`, `light-grey #eaeded`, `dark-grey #a0a3a3`, `muted #4f4f4f`, `brand-black #0d0d0d`, `dark-gold #d4af37`, `dark-blue #003f88`.
  - Dark-mode counterparts for each colour.
  - Radii: `card 1rem`, `field .625rem`. Container max 80rem. The font stack from research R2.
  - Update `.claude/skills/dga-design/SKILL.md` only if it lists token names.
- [x] T010 [P] Add the i18n keys for nav, footer, section labels, search, TOC, glossary filter, wave checker, pricing, e-invoicing and partners copy (taken from `arodoo_old/dist/{ar,en}/*.html` text) to `src/i18n/en.ts` and `src/i18n/ar.ts`.
- [x] T011 [P] Unit tests in `src/test/content.test.ts`: slug regex accepts `أساس-الاستحقاق` and `technical/sales/customers` and rejects `Bad_Slug`; a broken or one-way `translation` throws; `getCounterpartUrl` falls back to the listing; `docsTree` nests `technical/sales/customers` under `technical/sales`.
- [x] T012 🟣 Rebuild `src/partials/Navbar.astro` and `src/partials/Footer.astro` to the old layout:
  - Header: logo, then Products, Industries, Pricing, E-invoicing, a Resources menu (articles, glossary, docs, tools), the language switch, and the register CTA.
  - Mobile: a "Menu" button with `aria-expanded` that opens a `popover` drawer.
  - Footer columns: Product, Resources, Company. Social links.
  - The language switch uses `getCounterpartUrl`.
  - Tests in `src/test/pages.test.ts` assert the nav link names in both languages.

**Checkpoint**: `npm run typecheck && npm run test && npm run build` pass with the old pages still rendering.

## Phase 3: User Story 1 — Home page with the old theme and motion (P1) 🎯 MVP

**Goal**: `/` and `/en/` match `arodoo-home-0N.png` and `arodoo-home-en-0N.png`, with the bloodlines following the reading direction and a looping business flow.

**Independent test**: Compare the pages side by side with the screenshots, toggle reduced motion, and check `dir`.

- [x] T013 [P] [US1] Tests in `src/test/home.test.ts` (Astro container) for both languages:
  - The hero H1 text.
  - The bloodline SVG is `aria-hidden` and has the mirror class when `dir=rtl`.
  - The flow card is an `<ol>` with 4 items and the localized step text.
  - Sections in order: sectors (9 industry links), products (9 links), integrations, pricing teaser, demo CTA.
  - A reduced-motion rule exists in the built CSS.
- [x] T014 [P] [US1] Add keyframes to `src/styles/global.css`:
  - `hero-flow-trace` (6s, `cubic-bezier(.22,1,.36,1)`, `stroke-dasharray:100`, dashoffset -100 → 0, green glow)
  - `hero-flow-step` (active step highlight)
  - `hero-chip-float`
  - `integration-marquee`
  - `integration-packet`

  Add `@media (prefers-reduced-motion: reduce)` rules that set `animation: none` and show the traces fully drawn.
- [x] T015 [US1] Create `src/partials/home/Hero.astro`:
  - H1, the two CTAs (register and pricing), the "Live now" flow card.
  - The bloodline SVG (`viewBox 0 0 480 520`) with three base paths (opacity .08), end-node circles, and three `hero-flow-trace` paths with `pathLength=100` and `--flow-delay` 0s, 1.4s and 2.8s, using exactly the paths from research R3. Mirror it with `rtl:-scale-x-100`.
  - The flow card: an `<ol>` with 4 steps (invoice issued, cleared by Fatoora, stock and receivables updated, numbers in reports), each with a lucide icon in a soft-green circle and vertical connectors.
  - Floating chips: "Invoice cleared" with a green dot, "Stock updated" with a gold dot.
- [x] T016 [P] [US1] Create `src/partials/home/Sectors.astro`: a 3×3 grid of industry cards from `getEntries('industries', lang)`, with faint edge lines (the same motif, static), linking to `/industries/<slug>`.
- [x] T017 [P] [US1] Create `src/partials/home/Products.astro`: eyebrow plus H2 "Nine products, one platform, one set of data", a 3×3 grid from `getEntries('products', lang)`, the `accent` top border, and a "Learn more" arrow mirrored per direction.
- [x] T018 [P] [US1] Create `src/partials/home/Integrations.astro`: a duplicated logo track with the `integration-marquee` animation (reversed under RTL, paused on hover and focus, with an edge mask), a timeline with nodes, packets and a stem down to the hub card "Everything connects in arodoo". Logos are text badges or SVGs in `public/`; no third-party image URLs.
- [x] T019 [P] [US1] Create `src/partials/home/PricingTeaser.astro` and `src/partials/home/Demo.astro`: "Published prices, no surprises" with a link to `/pricing`, and "Book a demo" linking to or embedding the existing `RegisterForm` island.
- [x] T020 [US1] Create `src/scripts/motion.ts`, loaded from `Base.astro`, which does nothing when `prefers-reduced-motion: reduce`:
  - The flow step cycle sets `data-active` on one step at a time, every 1.5s.
  - Reveal on scroll: an IntersectionObserver adds `.is-visible` to `[data-reveal]` (the CSS default is visible when `.js` is absent).
  - Pointer tilt sets `--card-rotate-x/y` on `[data-tilt]` (`hover:hover` and `pointer:fine` only).
  - The cursor glow (`.page-cursor-glow`) follows `--cursor-x/y`.
  - Counters `[data-count]` count up once in view, with the final value already in the HTML.
- [x] T021 [US1] Recompose `src/pages/[...lang]/index.astro` from the new partials. Delete the replaced partials (`Hero`, `Features`, `HowItWorks`, `Modules`, `Why`, `Pricing`, `Faq`, `CTA`, `RecentArticles`) only if nothing else imports them. This is Opus review because it is a deletion.

**Checkpoint**: US1 passes T013; manual check against the screenshots.

## Phase 4: User Story 2 — Content sections in both languages (P1)

**Goal**: Every section has listing and entry pages in each language where content exists, styled like the screenshots.

**Independent test**: Open each listing and one entry per language; the language switch never 404s; `/blog` and the old `.html` URLs redirect.

- [x] T022 [P] [US2] Tests in `src/test/sections.test.ts`. For each section and language: the listing renders an H1 and links to its entries; an entry renders its title as H1; the counterpart `hreflang` appears only when paired; the switch on an unpaired article targets `/en/articles`.
- [x] T023 [US2] Create `src/templates/ContentLayout.astro`: breadcrumb, H1, description, prose body (logical properties, RTL tables), `hreflang` alternates only when paired, canonical from `VITE_SITE_URL`, and slots for a TOC and a related-links aside.
- [x] T024 [US2] Move the articles routes to `getEntries('articles')`: `src/pages/[...lang]/articles/{index,page/[page],[slug],rss.xml}.astro`. Cards match `arodoo-articles.png` (cover, green title, clamped excerpt). Show the date only when `date` is set. The RSS only lists dated entries and those in the current language.
- [x] T025 [P] [US2] Create `src/pages/[...lang]/glossary/index.astro` and `[slug].astro`. The listing groups terms by letter (the Arabic alphabet in ar, A–Z in en) and has letter chips as in-page links to `#letter-<x>`, matching `arodoo-accounting-glossary.png`.
- [x] T026 [P] [US2] Create `src/templates/DocsLayout.astro` and `src/pages/[...lang]/docs/{index,[...path]}.astro`:
  - A sidebar of nested `<details>` built from `docsTree`, with `aria-current="page"` on the current page.
  - The overview is a 2-column grid of module cards, matching `arodoo-docs.png`.
  - Previous and next links between pages.
- [x] T027 [P] [US2] Create `src/pages/[...lang]/industries/{index,[slug]}.astro` and `src/pages/[...lang]/products/{index,[slug]}.astro`, with product pages using the `accent` header variant.
- [x] T028 [P] [US2] Create `src/pages/[...lang]/tools/{index,[slug]}.astro` (the listing matches `arodoo-tools.png`, with the dashed "What would you find useful?" card linking to `register`) and `src/pages/[...lang]/vs/[slug].astro`.
- [x] T029 [P] [US2] Create `src/pages/[...lang]/pricing.astro`, `e-invoicing.astro` (a dark hero with a gold eyebrow, the wave table from `zatcaWaves.ts` with the last-review date, matching `arodoo-e-invoicing-*.png`) and `partners.astro` (matching `arodoo-partners.png`), with copy from the T010 i18n keys.
- [x] T030 [P] [US2] Create `src/pages/[...lang]/terms.astro` and `privacy.astro` from `<lang>/pages/*.md`. Extract the text from `arodoo_old/dist/{ar,en}/{terms,privacy}.html` into `ar/pages/` and `en/pages/`.
- [x] T031 🟣 [US2] Update `public/_redirects`:
  - Keep the existing `/blog*` rules.
  - Add `/ar/<p>.html /<p> 301` and `/en/<p>.html /en/<p> 301` for pricing, products, industries, docs, glossary, articles, tools, partners, terms and privacy.
  - Add `zatca.html` → `/e-invoicing` and `demo.html` → `/register`.
  - Check against `npm run preview:pages`.
- [x] T032 [US2] Confirm that the sitemap (`astro.config.mjs`, no change expected) and `src/pages/robots.txt.ts` cover the new routes. Add a test asserting that `/glossary`, `/docs` and `/e-invoicing` are in the built sitemap.

**Checkpoint**: All sections are browsable in both languages; T022 passes; zero broken internal links (T045).

## Phase 5: User Story 3 — Modern interactions (P2)

**Goal**: Modern enhancements on top of the old look; every page still works without scripts.

**Independent test**: Each feature works in both directions with JS on; the content is intact with JS off.

- [x] T033 [P] [US3] Tests in `src/test/wave.test.ts`: `findWave(2_000_000)` → Wave 20, `findWave(400_000)` → Wave 24, `findWave(100_000)` → `null`. Island tests in `src/partials/WaveChecker.test.tsx` (jsdom): a labelled input, a result in an `aria-live="polite"` region, and the text "not yet announced" in both languages.
- [x] T034 [P] [US3] Create `src/utils/zatcaWaves.ts` with `lastReviewed: '2026-07-26'` and the waves from research R12 (each `{ wave, thresholdSar, referenceYears, date, status }`). `findWave(revenueSar)` returns the lowest wave whose threshold is below the revenue, or `null` when the revenue is at most 187,500.
- [x] T035 [US3] Create the island `src/partials/WaveChecker.tsx` (a labelled number input or band select, using the `src/components/ui` primitives), mounted with `client:load` on `tools/[slug].astro` when `component: wave-checker`. The page also shows the static wave table for no-JS visitors.
- [x] T036 [P] [US3] Create `src/scripts/glossary.ts` and add a labelled filter `<input type="search">` to `glossary/index.astro`:
  - It filters the rendered terms by text and hides letter groups that become empty.
  - A polite live region announces the count, and an empty state shows "no matches".
  - The input is hidden without JS.
  - Test: filtering "accrual" leaves the matching term (jsdom test in `src/test/glossary.test.ts`).
- [x] T037 [P] [US3] Create `src/scripts/toc.ts` and add a TOC `nav` to `ContentLayout.astro` (from the `headings` returned by `render()`, H2 and H3; sticky on lg, a `<details>` on mobile). Scroll-spy sets `aria-current="true"`. A reading-progress bar (`aria-hidden`, `scaleX` driven by scroll). Test: the TOC lists the article's H2 text.
- [x] T038 [P] [US3] Add cross-document view transitions in `src/styles/global.css` (`@view-transition { navigation: auto; }`, with `view-transition-name` on the header and entry titles, and disabled under reduced motion).
- [x] T039 [P] [US3] Add copy-link anchors on content headings in `ContentLayout.astro`. A small handler in `src/scripts/toc.ts` uses `navigator.clipboard` and a visually hidden "Link copied" status.
- [x] T040 [P] [US3] Apply `data-reveal` and `data-tilt` to the listing cards (articles, industries, products, tools) and add a stats strip with `[data-count]` to the home page (figures only from the old site's copy; no invented numbers).
- [x] T041 [P] [US3] Extend dark mode to every new token and component. Check the hero lines, the flow card and the marquee in dark mode.
- [x] T042 [US3] Quick search (D2): create `src/pages/[...lang]/search.astro`, which renders every entry title, section and URL in the page's language as a list, with the same live filter as T036 (reuse `src/scripts/glossary.ts` by generalizing it to `src/scripts/filter.ts`). Add a "Search" link in the Navbar, and a `/` or Ctrl/⌘ K shortcut that goes to it. Test: the search page lists entries from at least 3 sections.

## Phase 6: Polish and cross-cutting

- [x] T043 [P] Remove the leftovers of the old article structure: `src/utils/Articles.ts` imports and tests that reference `content/articles`. Update the `CLAUDE.md` Layout section with the new content root (`ar/`, `en/`) and the new folders (`src/scripts/`, `src/partials/home/`) 🟣.
- [x] T044 Run the definition-of-done grep `grep -rnE '/api|fetch\(|localhost' src ar en`. Fix any hits, including imported content that mentions old API URLs.
- [x] T045 Add a broken-link test in `src/test/links.test.ts`: build the internal hrefs from all rendered pages (the container API, or a scan of `dist/` after the build) and assert each one resolves to a built route.
- [ ] T046 Run the quickstart checks in [quickstart.md](quickstart.md) §3. Run a Lighthouse mobile audit on `/`, one article and `/glossary`; the target is at least 90 for performance and accessibility (SC-005).
- [ ] T047 🟣 `reviewer` agent review of the whole diff, then `npm run typecheck && npm run test && npm run build`, then a PR into `main` through the `gh-pr` skill with the test results.

## Dependencies

- Phase 1 → Phase 2 → (US1 ∥ US2) → US3 → Polish.
- US1 needs T006 and T007 (industries and products data for the home cards), T009 and T012.
- US2 needs T004–T008 and T010. US1 and US2 can run in parallel after Phase 2.
- US3 needs `ContentLayout` (T023) for T037 and T039, glossary (T025) for T036, and tools (T028) for T035.
- T042 depends on T036.

## Parallel examples

- **Phase 2**: T008, T009, T010 and T011 together after T006 and T007.
- **US1**: T013, T014, T016, T017, T018 and T019 together, then T015 → T020 → T021.
- **US2**: T022, then T025, T026, T027, T028, T029 and T030 in parallel after T023 and T024.
- **US3**: T033 + T034, T036, T037, T038, T040 and T041 together.

## Implementation strategy

1. **MVP**: Phase 1 + Phase 2 + US1. The home page carries the new look and motion, and the existing articles still work.
2. **Increment 2**: US2. All imported content goes live with redirects. This is the largest SEO value; ship it as its own PR.
3. **Increment 3**: US3 modern interactions.
4. **Polish**: link check, Lighthouse, review, PR.

Commit after each checkpoint on `feat/001-old-theme-restyle`, after the reviewer has passed it.

## Implementation notes (2026-10-20)

- T002: only the 4 images the content references were copied (all 327 total 100 MB).
- T004: the importer also fixes the old site's ميزانية→ارودوية corruption (126 files), names products, industries and docs from the old home page and docs sidebar, and names glossary terms from their slug.
- T008: the section registry lives in `src/content.config.ts` (`SECTIONS`) and `src/utils/content.ts`; no separate `sections.ts`.
- T009: fonts are self-hosted in `src/assets/fonts` like the existing Arabic face.
- T012: the header menus are native popovers (no JavaScript).
- T033: 2,000,000 SAR falls in waves 1–19 (threshold 1.75m), not wave 20; tests assert the data.
- T042: `/search/` is a static page with the same filter as the glossary, plus a `/` shortcut (no `fetch`).
- T045: the link check is `scripts/check-links.mjs`, run after a build (0 broken links in 854 pages).
- T046: open: quickstart manual checks and the Lighthouse audit need a browser.
- T047: open: reviewer pass done before commit; commit and PR wait for the user's go-ahead.

## Phase 7: Follow-up polish (review feedback, 2026-10-20)

**Source**: user feedback and `specs/001issue.png`. **Independent test**: `npm run typecheck && npm run test && npm run build`, then check `/` and `/en/` in both themes. Stories are independent; each touches its own files except T053/T054 (both in the i18n files).

### US4: Hero heading line spacing (issue.png, marker 2)

- [x] T048 [P] [US4] In `src/partials/home/Hero.astro:35`, replace `leading-tight` on the `<h1>` with `leading-snug` (or `leading-[1.35]` if Arabic descenders/dots of line 1 still touch line 2's ascenders, as in marker 2 of `specs/001issue.png`); check at `sm` and `lg` widths in Arabic and English.

### US5: Document title separator "|"

- [x] T049 [US5] In `src/templates/Base.astro:39`, build `documentTitle` with ` | ` for both forms: `${title} | ${appName}` and `${appName} | ${t('website.brandTagline')}` (currently `·` and `—`).
- [x] T050 [US5] Update the expectation in `src/test/pages.test.ts:133` to `'Articles | arodoo'`, and add an assertion that the Arabic home page title is `'ارودو | نظام محاسبي عربي'`; grep `src/test` for other `· arodoo` / `·` title expectations and update them.

### US6: Arabic tagline "نظام محاسبي عربي"

- [x] T051 [P] [US6] In `src/i18n/ar.ts:239`, set `brandTagline: 'نظام محاسبي عربي'`; in `src/i18n/en.ts:240`, set `brandTagline: 'Arab Accounting System'` so both languages say the same thing. Grep `src` for other uses of `brandTagline` (e.g. OG/meta descriptions) and confirm they still read well.

### US7: Resources menu laid out like the Products menu

- [x] T052 [US7] In `src/partials/Navbar.astro`, make each `resources` entry `[href, label, description]`: use the existing keys `t('sections.articlesDescription')`, `t('sections.glossaryDescription')`, `t('sections.docsDescription')`, `t('sections.toolsDescription')`, and a new `t('nav.partnersDescription')` for partners.
- [x] T053 [US7] Add `partnersDescription` under `nav` in `src/i18n/en.ts` ("Resell, implement or integrate arodoo with us.") and the matching Arabic in `src/i18n/ar.ts` ("انضم إلينا لإعادة بيع ارودو أو تطبيقه أو ربطه بأنظمتك.").
- [x] T054 [US7] In `src/partials/Navbar.astro` `#nav-resources` (lines ~123–135), replace the `<ul>` of `menuLink` items with the same markup as `#nav-products`: `div.mx-auto.grid.max-w-page.gap-2.p-6.sm:grid-cols-2.lg:grid-cols-3`, each item an `<a class="group rounded-lg p-4 transition-colors hover:bg-surface-sunken">` with a bold title span (`group-hover:text-primary-text`) and a `mt-1 block text-sm text-ink-subtle` description span; keep `aria-current={isCurrent(href)}`. Leave the mobile menu (line ~177) as a plain list.
- [x] T055 [US7] Add a test in `src/test/pages.test.ts` that the rendered header's resources menu contains the articles link with the text of `sections.articlesDescription` (both languages).

### US8: Green glow on focused input fields

- [x] T056 [US8] In `src/styles/global.css`, add one shared focus rule for text fields: `input:not([type=radio]):not([type=checkbox]):focus-visible, textarea:focus-visible, select:focus-visible` gets `border-color` of the primary token and a `box-shadow: 0 0 0 3px` + soft outer glow (`0 0 16px`) using the primary/brand green token with alpha (via `rgb(var(--…) / .35)` or `color-mix`, no hex), `outline: none`, with a `transition` on `box-shadow` disabled under `prefers-reduced-motion: reduce`. Make sure the dark-theme override at `global.css:351` does not replace it for these fields. Contrast of the ring against `surface` must be ≥ 3:1 (WCAG 2.4.11/1.4.11).
- [x] T057 [P] [US8] In `src/components/ui/controlStyles.ts`, drop any `focus:`/`focus-visible:` ring classes that would fight the new rule, so `RegisterForm.tsx` inputs, selects and textareas pick up the glow; check the search bars in `src/pages/[...lang]/search.astro:37` and `src/pages/[...lang]/glossary/index.astro:44` glow identically.

### US9: Glossary spacing between search bar and letters

- [x] T058 [P] [US9] In `src/pages/[...lang]/glossary/index.astro:37`, change the filter label's `mb-3` to `mb-5` so the letter chips sit further from the search bar; also widen chip spacing in the `<ul class="flex flex-wrap gap-1.5">` (line ~48) to `gap-2`.

### Phase 7 close

- [x] T059 Run `npm run typecheck && npm run test && npm run build`, then the `reviewer` agent on the diff, then commit on `feat/001-old-theme-restyle` (not `main`).

**Dependencies**: T049 → T050; T052 + T053 → T054 → T055; T056 → T057. All other Phase 7 tasks are independent. **Parallel**: T048, T051, T056, T058 together; then T049, T052/T053. **MVP**: US5 + US6 (the title), they are the most visible and smallest.
