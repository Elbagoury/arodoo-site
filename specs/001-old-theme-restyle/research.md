# Research: Old-Theme Restyle and Content Sections

Sources: `arodoo_old/dist` (an HTTrack mirror of arodoo.com taken 2026-10-08), `arodoo_old/screenshots` (20 PNGs), and `arodoo_old/{ar,en}` markdown. Haiku agents inventoried the screenshots and the markdown; the `dist` CSS, JS and HTML were read with scripts.

## R1. Theme tokens

- **Decision**: Port the old tokens into `tailwind.config.mjs` and `src/styles/global.css` as named tokens: `arodoo-green #004523`, `dark-green #002711`, `light-green #05c169`, `soft-green #cbf1df`, `soft-grey #f8f9fa`, `light-grey #eaeded`, `dark-grey #a0a3a3`, `muted #4f4f4f`, `brand-black #0d0d0d`, `dark-gold #d4af37`, `dark-blue #003f88`. Radii: card 1rem, field .625rem. Containers up to 80rem. Breakpoints 40/48/64/80/96rem. Add dark-mode values for each token, since the old site had no dark mode.
- **Rationale**: These are the exact values in `dist/_astro/*.css`, and the project rule allows hex values only in tokens.
- **Alternatives**: Sampling colours from the screenshots was rejected because it is less exact.

## R2. Fonts

- **Decision**: Self-host IBM Plex Sans (latin variable), IBM Plex Sans Arabic (400/600/700) and the `Riyal` glyph font (U+20C1) from `arodoo_old/dist/fonts/` in `public/fonts/`. Use the stack `"Riyal","IBM Plex Sans Arabic","IBM Plex Sans",system-ui`, with `font-display: swap` and a preload for the Arabic 400 weight.
- **Rationale**: These are the old site's exact fonts. Self-hosting keeps the site static with no third-party request. Plex is OFL-licensed.
- **Alternatives**: Google Fonts was rejected because it adds an external request and privacy exposure.

## R3. Green "bloodline" hero lines

- **Decision**: Reuse the old SVG (`viewBox 0 0 480 520`). It has three `hero-flow-base` paths (opacity .08), end nodes, and three `hero-flow-trace` paths (`pathLength=100`, `stroke-dasharray:100`) animated by `@keyframes hero-flow-trace` (6s, `cubic-bezier(.22,1,.36,1)`, `--flow-delay` 0/1.4/2.8s, with a green drop-shadow glow). The paths are drawn left to right. Under `dir=rtl` the SVG is flipped with `scale-x:-1`, so the trace runs right to left in Arabic and left to right in English. This is pure CSS and needs no JS.
  - Path 1: `M40 60H210C265 60 265 138 320 138H440`
  - Path 2: `M40 260H150C215 260 215 190 280 190H440`
  - Path 3: `M40 420H235C300 420 300 342 365 342H440`
- **Enhancement**: Repeat the same line motif faintly at section edges (sectors, pricing), as the screenshots show. Animate it only while it is in view.
- **Reduced motion**: The traces are shown fully drawn and static.

## R4. Business-flow card

- **Decision**: Use a card ("تدفّق أعمالك في ارودو" / "Your business flow in arodoo", with a "Live now" dot) holding four steps: invoice issued → cleared by Fatoora → stock and receivables updated → numbers in reports. Each step has a mint icon circle joined by a vertical connector. The CSS cycles an active step and connector pulse (`hero-flow-node-active`) in a loop, staggered per step. Two floating chips ("Invoice cleared" with a green dot, "Stock updated" with a gold dot) use `hero-chip-float`. A pointer-tilt (`--hero-rotate-x/y`) is added only on fine pointers.
- **Rationale**: This matches the screenshots and the old CSS. CSS runs the loop; JS only adds the tilt.

## R5. Motion library

- **Decision**: Use no GSAP. The old site lazy-loaded GSAP and ScrollTrigger for entrance and stagger motion (`data-marketing-motion` = product-hero, feature-grid, split-feature, step-timeline). Replace it with one small module, `src/scripts/motion.ts`, which uses `IntersectionObserver` to add `.is-visible`, with CSS transitions doing the motion. The module also handles card tilt, the cursor glow, counters and reading progress.
- **Rationale**: This avoids a new dependency (which would need Opus review). Native APIs cover every effect the old site used, and the work costs a few KB instead of about 70KB.
- **Alternatives**: GSAP (heavier, a new dependency) and Motion One (also a new dependency) were rejected.

## R6. Integrations marquee and timeline

- **Decision**: Use CSS `@keyframes integration-marquee` (`translate(calc(-50% - .5rem))`) on a duplicated logo track with edge fade masks. The direction is reversed under RTL. Packets move along the timeline with `integration-packet` and `integration-converge-start/end` into the hub card. The animation pauses on hover and focus, and stops under reduced motion.

## R7. Content location and format

- **Decision**: Store content at the repository root as `ar/<section>/**.md` and `en/<section>/**.md`, as requested. The sections are articles, glossary, industries, products, docs, tools, vs and pages. A one-time import script (`scripts/import-old-content.mjs`, run once and then deleted or kept under `scripts/`) copies the files from `arodoo_old` and adds frontmatter:
  - `title`: the first H1, else the first H2, else the slug with dashes turned to spaces
  - `description`: the first paragraph, plain text, at most 160 characters
  - `translation`: the counterpart's slug when one is known
  - `order`: for docs
  - It also strips the leading H1 when that H1 became the title.
- **Rationale**: The files have no frontmatter (verified: none in about 1,100 files). Frontmatter makes the content editable and lets the schema validate it at build time. A loader that parses titles from the body would hide the data.
- **`-2` duplicates**: dropped (Q1). 309 of 315 are byte-identical. The other 6 differ only in a link target.
- **Dates**: the source has none. `date` becomes optional for imported entries, and listings sort by title within a section. Articles without a date show no date. No date is ever invented.

## R8. Slugs and pairing

- **Decision**:
  - Allow Unicode slugs (`^[\p{L}\p{N}]+(-[\p{L}\p{N}]+)*$`u). Arabic URLs are percent-encoded and Arabic search engines index them well, which keeps the old addresses.
  - Pair docs, industries, products, tools and vs by the same slug (they match in both languages).
  - Pair articles only where `translation` is set. Only `difference-between-capex-and-opex` is known; the image `7ecc4949…webp` hints at a second pair, `القيود-اليومية` ↔ `manual-journals`.
  - Glossary terms start unpaired.
  - An unpaired entry's language switch goes to the other language's section listing (FR-010).
- **Alternatives**: Transliterating Arabic slugs was rejected because it breaks the old URLs.

## R9. Old site URLs and redirects

- **Decision**: The old routes were `/ar/<page>.html` and `/en/<page>.html`. Add `_redirects` entries from `/ar/:page.html` to `/:page` and from `/en/:page.html` to `/en/:page` for the known pages (pricing, products, industries, zatca, docs, glossary, articles, tools, partners, demo→register, terms, privacy). Keep the existing `/blog` redirects. This needs Opus review because it touches `public/_redirects`.

## R10. Images and links inside content

- **Decision**:
  - Copy `arodoo_old/dist/images/cms/*` (327 files) to `public/images/cms/` and rewrite `../../images/cms/` to `/images/cms/`.
  - Rewrite `../../index.html` and `../demo.html` to the localized home and register paths, and rewrite docs links like `../features/x.html` to docs routes. The import script does this rewriting.
  - The two YouTube `<iframe>`s become `youtube-nocookie.com` embeds. This needs a `frame-src` entry in `public/_headers` (Opus review). The alternative is a link card, which is the default if the CSP change is declined.

## R11. Sections without markdown

- **Decision**: Build these from the copy in `dist` and the screenshots, as i18n-driven `.astro` pages:
  - home
  - pricing
  - e-invoicing (`zatca`)
  - partners
  - products listing
  - industries listing
  - tools listing
  - register (keeps the existing `mailto:` form)
  - terms and privacy, as markdown under `ar/pages` and `en/pages`
- **Out of scope**: `analytics`, `gtm`, `wtmg` and `sw_iframe` are tracking artifacts. The old `LeadForm` posted to `/api/lead` with Turnstile, which the static-only rule forbids, so the demo form stays `mailto:`.

## R12. ZATCA wave checker

- **Decision**: Build a React island, `src/partials/WaveChecker.tsx`. The visitor picks a VAT-taxable revenue band and sees their wave and its date. The data comes from the old zatca page, last reviewed 26 July 2026:

| Wave | Revenue above (SAR) | Reference years | Integration date |
|------|---------------------|-----------------|------------------|
| 1–19 | 3bn → 1.75m | 2021–2023 | Passed (Jan 2023 – Sep 2025) |
| 20 | 1,500,000 | 2022 or 2023 | 31 Oct 2025 |
| 21 | 1,250,000 | 2022–2024 | 30 Nov 2025 |
| 22 | 1,000,000 | 2022–2024 | 31 Dec 2025 |
| 23 | 750,000 | 2022–2024 | 31 Mar 2026 |
| 24 | 375,000 | 2022–2024 | 30 Jun 2026 |
| 25 | 187,500 | 2022–2025 | From 1 Feb 2027 |

  - The waves are kept in `src/utils/zatcaWaves.ts` with a `lastReviewed` date that the page displays.
  - Revenue below 187,500 returns "not yet announced".
  - Without JS, the page shows the full table.
- **Rationale**: Q3 = A, and the form is real interactivity. Nothing is sent anywhere.

## R13. Modern enhancements (beyond the old site)

| Feature | Approach | JS? |
|---------|----------|-----|
| Cross-page transitions | CSS `@view-transition { navigation: auto }` plus `view-transition-name` on the header and card titles | none |
| Scroll reveal and stagger | IntersectionObserver plus CSS (R5) | small |
| Card 3D tilt and glow | pointer vars `--card-rotate-x/y`, `--card-glow-opacity` (fine pointers only) | small |
| Cursor glow | fixed radial gradient following `--cursor-x/y` (from the old site) | small |
| Animated stat counters | count up once in view; the final number is in the HTML | small |
| Quick search (Ctrl/⌘ K) | native `<dialog>` that filters a build-time JSON index (`/search-<lang>.json`: title, section, url; about 400 entries per language) | small, lazy-loaded |
| Glossary filter | letter chips as anchor links (no JS) plus a live text filter over the rendered list | small |
| Reading progress and table of contents | `headings` from Astro `render()`; scroll-spy with IntersectionObserver; a sticky table of contents on large screens, a `<details>` on mobile | small |
| Docs sidebar | `<details>` tree, current page marked `aria-current` | none |
| Dark mode | the existing theme toggle, extended to the new tokens | existing |
| Copy-link on headings | anchor plus `navigator.clipboard` | small |
| Mobile drawer nav | `<dialog>` or `popover` attribute | none |

  - All scripts are bundled Astro `<script>` modules under `src/scripts/`.
  - Each feature works without scripts or degrades to the static content.

## R14. "Pages ship no JavaScript" rule

- **Decision**: Amend the CLAUDE.md rule to: "Pages are `.astro`. Content renders without JavaScript; small progressive-enhancement scripts in `src/scripts/` are allowed. React islands are only for forms and tools (RegisterForm, WaveChecker)."
- **Rationale**: The user explicitly asked for JS interactions. This needs the user's sign-off as a governance change (see Complexity Tracking in plan.md).

## R15. Brand name

- **Finding**: The old site mixes "ميزان/Mezan" (in the screenshots) with "ارودو" (in dist `ar.html`). The current site uses "arodoo".
- **Decision**: Keep the current i18n brand strings and do not import the old brand names. This is flagged for the user.
