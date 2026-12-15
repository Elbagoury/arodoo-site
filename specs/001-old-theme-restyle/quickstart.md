# Quickstart: validate the restyle

## Prerequisites
- Node 24 (`.nvmrc`), then `npm ci`
- `.env` copied from `.env.example`, with `VITE_SITE_URL` and `VITE_CONTACT_EMAIL` set

## 1. Import the old content (one time)
```sh
node scripts/import-old-content.mjs arodoo_old
```
Expected:
- The script reports about 84 ar and 72 en articles, 257 + 257 glossary terms, 49 + 49 docs, 9 + 9 industries, 9 + 9 products, 1 + 1 tools, 1 + 1 vs, with 315 `-2` files skipped.
- Each file under `ar/` and `en/` has `title` and `description` frontmatter (see [data-model.md](data-model.md)).
- `public/images/cms/` holds the old images.

## 2. Gates
```sh
npm run typecheck && npm run test && npm run build
```
Expected:
- All three pass.
- The build fails if a `translation` link is broken or a slug is invalid (try it by adding `translation: nope` to one file).

## 3. Manual checks (`npm run preview`)
| Check | Expected |
|-------|----------|
| `/` and `/en/` side by side with `arodoo_old/screenshots/arodoo-home-0N.png` and `arodoo-home-en-0N.png` | Same sections in the same order: hero + flow card, sectors, nine products, integrations marquee + timeline, pricing, demo, footer |
| Hero lines | Arabic: right to left. English: left to right |
| Business-flow card | The steps highlight in sequence in a loop |
| OS reduced motion on | Nothing loops; all lines are drawn |
| `/glossary` | Letter chips jump to groups; typing filters live |
| `/docs` | Sidebar tree; current page marked; matches `arodoo-docs.png` |
| `/tools/zatca-wave-checker` | 2,000,000 → Wave 20; 100,000 → not yet announced |
| Ctrl/⌘ K on any page | The search dialog opens; Esc closes it |
| Language switch on an Arabic-only article | Lands on `/en/articles` |
| JS disabled | Every page is readable and every link works |
| `/ar/pricing.html` on `npm run preview:pages` | Redirects to `/pricing` |

## 4. Definition-of-done greps
```sh
grep -rnE '/api|fetch\(|localhost' src ar en
```
Expected: no hits that call a server. The quick-search loads its same-origin JSON index with `fetch('/search.json')`. That is a static file, but it must be called out in review because the rule bans `fetch`. The fallback is to inline the index in the dialog's HTML.

Page audit on mobile: accessibility and performance scores of at least 90 on `/`, `/articles/<slug>` and `/glossary` (SC-005).
