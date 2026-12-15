# Feature Specification: Old-Theme Restyle and Content Sections

**Feature Branch**: `feat/001-old-theme-restyle`

**Created**: 2026-10-20

**Status**: Draft

**Input**: User description: "Restyle the current arodoo Astro website to match the theme and layout of ./arodoo_old/dist and ./arodoo_old/screenshots, enhanced with JavaScript interactions. Home page: animated green "bloodline" lines flowing right-to-left in Arabic and left-to-right in English; an animated business-flow section. Move markdown content from ./content/articles to ./ar/articles and ./en/articles (and similar per-language folders), copying the md files from ./arodoo_old/ar and ./arodoo_old/en. Create every website section that content implies (glossary, industries, docs, etc.) in both languages. As a UI/UX expert, add modern features so the site looks more modern than arodoo_old."

## Source inventory (arodoo_old)

| Section | Arabic files | English files | Notes |
|---------|-------------|---------------|-------|
| articles | 142 (58 are `-2` duplicates) | 72 | No frontmatter; slugs differ per language (Arabic slugs in Arabic script) |
| glossary | 514 (257 are `-2` duplicates) | 257 | No frontmatter |
| industries | 9 | 9 | Same slugs in both languages |
| products | 9 | 9 | core, hr, pos, pay, manufacturing, workflows, integrations, api, nour-ai |
| docs | 98 across both, nested (`docs/technical/...`) | | Hierarchical |
| tools | 1 (zatca-wave-checker) | 1 | |
| vs | 1 (qoyod) | 1 | Competitor comparison |

Screenshots exist for home (6 Arabic, 6 English), articles, glossary, docs, e-invoicing (ar/en), partners and tools.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Home page with the old theme and motion (Priority: P1)

A visitor opens the home page in Arabic or English. It has the same look and layout as the old site's home page screenshots. Green "bloodline" lines flow across the page in the reading direction (right to left in Arabic, left to right in English), and the business-flow section animates through its steps.

**Why this priority**: The home page is the first impression and the main reason for the restyle.

**Independent Test**: Open `/` and `/en/`, compare them side by side with `arodoo-home-0N.png` and `arodoo-home-en-0N.png`, and confirm the line direction and the business-flow animation.

**Acceptance Scenarios**:

1. **Given** the Arabic home page, **When** it loads, **Then** the green lines move from right to left.
2. **Given** the English home page, **When** it loads, **Then** the green lines move from left to right.
3. **Given** a visitor who has asked their system for reduced motion, **When** either home page loads, **Then** the lines and the business flow are shown in a still state and remain readable.
4. **Given** the home page, **When** the visitor scrolls through it, **Then** each section from the screenshots appears in the same order with equivalent content.

---

### User Story 2 - Content sections in both languages (Priority: P1)

A visitor can browse articles, glossary, industries, products, docs, tools and the comparison page in the language they chose. Each section has a listing page and detail pages, styled like the old site's screenshots.

**Why this priority**: Most of the site's search traffic and value is in this content.

**Independent Test**: Visit each section's listing page in both languages, open one entry, and confirm the content renders and the navigation reaches it.

**Acceptance Scenarios**:

1. **Given** the glossary listing, **When** the visitor picks a term, **Then** its definition page opens in the same language.
2. **Given** the docs section, **When** the visitor opens it, **Then** the nested docs hierarchy is navigable (sidebar or tree), matching `arodoo-docs.png`.
3. **Given** an entry that exists in only one language, **When** the visitor switches language on that page, **Then** they are taken to the other language's section listing rather than a broken page.
4. **Given** any old article address under `/blog`, **When** it is requested, **Then** it still redirects to the article.

---

### User Story 3 - Modern interactions (Priority: P2)

On top of the old look, the visitor gets modern touches: glossary search and A–Z/alphabet filter, a reading-progress bar and table of contents on long pages, scroll-reveal for sections, an animated counter strip, a polished dark mode and a command-style quick search across sections.

**Why this priority**: These make the site feel more modern than the old one, but the site still works without them.

**Independent Test**: With scripts disabled every page still shows its content; with scripts enabled each feature works in both languages and directions.

**Acceptance Scenarios**:

1. **Given** the glossary listing, **When** the visitor types part of a term, **Then** the list narrows to matching terms immediately.
2. **Given** a long article, **When** the visitor scrolls, **Then** a progress indicator advances and the table of contents highlights the current heading.
3. **Given** scripts are disabled, **When** any page loads, **Then** all content and links are still usable.

---

### Edge Cases

- Arabic and English entries are not one-to-one (articles: 84 unique Arabic vs 72 English). Language switching must not lead to a 404.
- Arabic `-2` files are duplicates and are not published (FR-011).
- Source files have no frontmatter, so titles, descriptions and dates must come from somewhere (first heading, the old dist HTML, or defaults).
- Docs pages are nested several levels deep and need a stable URL per page.
- Very long glossary listing (257+ terms) must stay fast to scroll and search.
- Mixed-direction text (English terms inside Arabic content) must render correctly.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST reproduce the visual theme (colours, type, spacing, header, footer, cards) and page layouts shown in `arodoo_old/screenshots` and `arodoo_old/dist`, while staying within the project's design tokens.
- **FR-002**: The home page MUST show animated green lines whose direction follows the page language (right to left in Arabic, left to right in English).
- **FR-003**: The home page MUST include an animated business-flow section that steps through the flow shown in the old home page.
- **FR-004**: All animation MUST respect the visitor's reduced-motion preference and MUST NOT block reading or interaction.
- **FR-005**: Content MUST be organised per language as `ar/<section>/` and `en/<section>/`, replacing `content/articles/<slug>/{ar,en}.md`.
- **FR-006**: The site MUST publish these sections in both languages, each with a listing page and a page per entry: articles, glossary, industries, products, docs (hierarchical), tools, and comparisons (vs).
- **FR-007**: The main navigation and footer MUST link to every section.
- **FR-008**: Every page MUST remain fully readable and navigable without scripts; scripts only enhance.
- **FR-009**: The site MUST add modern enhancements: glossary search and letter filter, a cross-section quick search, reading progress and table of contents on long pages, scroll-reveal sections, and an animated statistics strip.
- **FR-010**: Language switching on an entry with no counterpart MUST land on the other language's section listing.
- **FR-011**: Arabic `-2` files MUST be handled as duplicates and dropped; the file without the suffix is published.
- **FR-012**: The rule "every entry exists in both languages" MUST be relaxed: an entry publishes in whichever language it exists; paired entries link to each other.
- **FR-013**: The interactive tool (ZATCA wave checker) MUST be rebuilt as a working tool that runs entirely in the browser, sends nothing anywhere, and still shows its explanation without scripts.
- **FR-014**: The existing redirects, sitemap, feeds, canonical and language-alternate links MUST cover all new sections.
- **FR-015**: The site MUST stay static: no server calls, no accounts and no data sent anywhere except the existing `mailto:` registration.

### Key Entities

- **Content entry**: section, language, slug, title, optional description, body, optional counterpart in the other language, and its place in the hierarchy (for docs).
- **Section**: name, listing layout, entry layout, navigation label in both languages.
- **Glossary term**: a content entry with an initial letter used for filtering.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A side-by-side review of every screenshot against the new site finds the same sections, order and visual style on 100% of the screenshotted pages.
- **SC-002**: 100% of the unique source markdown files are reachable from a listing page in their language.
- **SC-003**: No link on the site leads to a missing page (zero broken internal links).
- **SC-004**: Glossary search results update in under 100 ms of typing on a mid-range phone.
- **SC-005**: Pages score 90 or higher for accessibility and performance in a standard page audit on mobile.
- **SC-006**: With reduced motion enabled, no element on any page moves continuously.

## Assumptions

- Titles come from the first heading of each file or from the matching page in `arodoo_old/dist`; descriptions come from the first paragraph.
- Products, industries, tools and vs keep the same slugs in both languages and are paired by slug. Articles and glossary are paired only where the old dist links them.
- The registration flow stays as it is (a `mailto:` request).
- Partners and e-invoicing screenshots are covered by product or landing pages built from the products content; no new content is written beyond what `arodoo_old` contains.
- `arodoo_old/` is a read-only source and is not shipped.

## Clarifications

### Session 2026-10-20

- Q: Arabic `-2` files? → A: Drop as duplicates.
- Q: Single-language entries? → A: Publish in their own language; relax the both-languages rule.
- Q: ZATCA wave checker? → A: Rebuild as a working in-browser tool.
