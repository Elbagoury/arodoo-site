# arodoo website

The public marketing website for arodoo, an Arabic-first cloud ERP: the home page, a workspace request form, Markdown articles, and the language switch (Arabic by default, with English). It is built with [Astro](https://astro.build) into static HTML, one file per page and language, and deployed to Cloudflare Pages.

There is no Go backend, no database, and no API. The site makes no network requests of its own. The only JavaScript sent to the browser is the registration form (a React island) and the articles' theme toggle.

The project structure follows the Astro boilerplate (`src/pages`, `src/templates`, `src/partials`, `src/utils`), with arodoo's DGA design tokens, content and translations.

## Requirements

- **Node.js 22.22 or newer** (Astro 7 needs it). `.nvmrc` pins Node 24, which CI and Cloudflare Pages use.
- **npm** (comes with Node). The lockfile is `package-lock.json`.

## Local development

```sh
npm install
cp .env.example .env.local   # optional: set VITE_CONTACT_EMAIL and VITE_SITE_URL
npm run dev                  # http://localhost:4321
```

## Scripts (run at the repository root)

| Command | What it does |
|---|---|
| `npm run dev` | Astro dev server |
| `npm run typecheck` | `astro check`: TypeScript over the `.astro` pages, the app and its tests |
| `npm run test` | Vitest: unit tests, the form island (jsdom) and every page rendered through Astro's container API |
| `npm run test:watch` | Vitest in watch mode |
| `npm run build` | **Build command.** Typecheck, then the static build into `dist` |
| `npm run preview` | Serves `dist` with Astro's static server (quick check, ignores `_redirects` and `_headers`) |
| `npm run preview:pages` | **Pages-accurate preview.** Serves `dist` with Cloudflare's local Pages runtime (`wrangler pages dev`), which applies `_redirects` and `_headers` as production does. Run `npm run build` first |
| `npm run deploy` | **Manual deploy.** Builds, then uploads `dist` to the production branch (`main`) of the Pages project |
| `npm run deploy:preview` | Builds, then uploads `dist` as a preview deployment named after the current Git branch |

The deploy scripts (`scripts/pages-deploy.sh`, POSIX `sh`) use the Pages project `arodoo`; set `CF_PAGES_PROJECT` to use another name. `deploy:preview` refuses to run on `main` or a detached HEAD, so it can never publish production by accident. Wrangler runs through `npx` at a pinned version (`wrangler@4.147.0`), so it is not a project dependency and does not slow down the Pages build.

## Project layout

```
.github/workflows/ci.yml        typecheck, tests and build on every pull request and push to main
ar/<section>/, en/<section>/    the content, one Markdown file per entry: articles, glossary, industries,
                                products, docs, tools, vs, pages (terms, privacy, partners, e-invoicing)
scripts/import-old-content.mjs  one-time import from the old site (arodoo_old/), see "Content" below
scripts/check-links.mjs         after a build: every internal link leads to a built page
public/                         static files: _redirects, _headers (cache, security), icons, images
src/pages/                      routes; [...lang]/ builds every page twice: Arabic at /, English at /en/
  [...lang]/index.astro         home page
  [...lang]/register.astro      workspace request
  [...lang]/pricing.astro       plans with a monthly/yearly switch (CSS only), add-ons and questions
  [...lang]/e-invoicing.astro   ZATCA explainer with the wave table
  [...lang]/search.astro        every entry on one page, with a live filter
  [...lang]/[page].astro        terms, privacy, partners
  [...lang]/articles/           listing (index, page/[page]), one article ([slug]), RSS feed (rss.xml.ts)
  [...lang]/glossary/ docs/ industries/ products/ tools/ vs/   listing and entry pages
  404.astro, robots.txt.ts
src/templates/                  Base.astro (the document and its <head>), SiteLayout.astro (header, page,
                                footer), ContentLayout.astro (an entry: breadcrumb, contents, reading progress)
src/partials/                   header, footer, cards, listings, docs sidebar; home/ (the home sections);
                                RegisterForm.tsx and WaveChecker.tsx (the React islands)
src/scripts/                    progressive enhancement: motion, table of contents, list filter
src/components/ui/              design-system primitives: .astro for static pieces, React for the form controls
src/components/layout/          language switch and theme toggle
src/i18n/                       English and Arabic dictionaries, translator and language/URL helpers
src/utils/                      AppConfig.ts (the only reader of environment variables), content.ts
                                (languages, slugs, URLs, translations, docs tree), zatcaWaves.ts,
                                pagination, registration, theme
src/styles/global.css           design tokens (the arodoo palette), dark theme, typography, motion, RTL helpers
src/content.config.ts           one collection per section and its front matter schema
src/test/                       page tests and the test setup
astro.config.mjs, vitest.config.ts, tailwind.config.mjs, tsconfig.json, package.json, package-lock.json
```

Design rules are in `.claude/skills/dga-design/SKILL.md`. Agent instructions are in `.claude/CLAUDE.md`.

## Languages and addresses

Arabic is the primary language and has no prefix; English lives under `/en/`. Every fixed page exists in both; a content entry exists in the languages it was written in:

| Page | Arabic | English |
|---|---|---|
| Home | `/` | `/en/` |
| Workspace request | `/register/` | `/en/register/` |
| Articles | `/articles/`, `/articles/page/2/`, … | `/en/articles/`, … |
| One article | `/articles/<slug>/` | `/en/articles/<slug>/` |
| RSS feed | `/articles/rss.xml` | `/en/articles/rss.xml` |
| Glossary, docs, industries, products, tools, comparisons | `/glossary/`, `/docs/`, … | `/en/glossary/`, … |
| Pricing, e-invoicing, partners, search | `/pricing/`, `/e-invoicing/`, `/partners/`, `/search/` | `/en/…` |
| Terms, privacy | `/terms/`, `/privacy/` | `/en/terms/`, `/en/privacy/` |

The language switch links to the current page in the other language; on an entry with no translation it leads to the other language's listing. Each page names its other-language version with `hreflang` links only when that version exists. Strings live in `src/i18n/en.ts` and `src/i18n/ar.ts`; a test keeps them in parity.

## Public configuration

| Variable | Purpose |
|---|---|
| `VITE_CONTACT_EMAIL` | Mailbox that receives registration requests. The form opens an email to it. When empty, the form shows that it cannot send. |
| `VITE_SITE_URL` | The public address, e.g. `https://example.com`. The build needs it for the sitemap, the RSS feeds and canonical and `hreflang` links. When empty, only `robots.txt` is written and the articles show no feed link. |

Both are read at build time and written into the public pages, so never put a secret in one. Copy `.env.example` to start.

## Content

Each entry is one Markdown file, `<lang>/<section>/<slug>.md`, and its URL is `/<section>/<slug>/` (`/en/…` for English; pages such as `terms` sit at the root). Slugs are words of letters and digits in any script joined by `-`, so Arabic slugs keep their Arabic addresses; docs nest with `/`.

```markdown
---
title: The page title
description: One sentence for listings, search results and the feed (160 characters at most).
translation: the-slug-in-the-other-language
date: 2026-10-20                       # articles only, optional
cover: /articles/images/my-article.png # articles only, optional; then coverAlt is required
coverAlt: What the cover shows
---

The body, in Markdown (GitHub-flavoured: tables, lists, code).
```

- An entry may exist in one language only. When it exists in both, each file names the other in `translation`; the build fails, naming the file, if a translation is missing or does not point back.
- Products, industries, docs and glossary terms also carry `name` (and products and industries `summary`) for cards and menus; docs carry `order` for the sidebar.
- Markdown is rendered to HTML at build time and its HTML is kept, so treat it as code: only the team writes it.
- The content was imported from the old site with `node scripts/import-old-content.mjs arodoo_old`. It drops the Arabic `-2` duplicates, adds the front matter, rewrites old `.html` links and copies the images the content uses into `public/images/cms/`. Re-running it overwrites the imported files, so edit content in place once it is live.
- The site has a dark theme. It follows the reader's system setting until they press the moon button, and then remembers their choice.

The blog's old addresses (`/blog`, `/blog/page/N`, `/blog/<slug>`, both feeds and the images) redirect permanently to the articles in one hop, the old `/sitemap.xml` to `/sitemap-index.xml`, and the old arodoo.com addresses (`/ar/…`, `/ar/pricing.html`, `/en/zatca.html`, …) to their new pages (see `public/_redirects`).

## External services

None are wired in. There is no analytics script, no form service and no CDN-hosted font. The registration form works through the visitor's own email app.

## Deploying to Cloudflare Pages

The site is static: no Workers, no Functions, no adapter, no bindings. Cloudflare Pages builds and deploys it through its **Git integration**: every push to `main` is a production deployment, and every other branch gets a preview URL. GitHub Actions (`.github/workflows/ci.yml`) only checks the change; it never deploys.

There is deliberately no `wrangler.toml`. With one, Pages treats the file as the source of truth and the matching dashboard settings become read-only, and the `VITE_` variables this build needs are managed in the dashboard.

> **Create a Pages project, not a Worker.** "Workers & Pages → Create → Import a repository" makes a *Worker* with Workers Builds, which runs a **deploy command** after the build. If that command is `npm run deploy`, it calls `wrangler pages deploy` with the Workers build token, which has no Pages permission, and fails with `Authentication error [code: 10000]` on `/pages/projects/arodoo`. A Pages project has no deploy command: it publishes `dist` itself.

### First-time setup

1. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Connect to Git** (the **Pages** tab) and select this repository.
2. Set the build configuration:

   | Setting | Value |
   |---|---|
   | Project name | `arodoo` (or set `CF_PAGES_PROJECT` for the manual deploy scripts) |
   | Production branch | `main` |
   | Framework preset | Astro (or None; the values below are what matters) |
   | **Build command** | `npm run build` |
   | **Build output directory** | `dist` |
   | Root directory | *(leave empty: the repository root)* |

   Pages installs the dependencies from `package-lock.json` before the build command, and takes the Node version from `.nvmrc`.

3. Under **Settings → Variables and Secrets**, add for **both** Production and Preview:

   | Variable | Production | Preview |
   |---|---|---|
   | `VITE_CONTACT_EMAIL` | the live mailbox | a test mailbox, so previews do not send to the live one |
   | `VITE_SITE_URL` | the custom domain, e.g. `https://arodoo.example` | *(leave empty, so previews publish no canonical links to themselves)* |

   `BUN_VERSION`, which the Bun build needed, can be deleted.

4. **Save and Deploy.** The first build runs from `main`.
5. For a custom domain, open **Custom domains** in the project and add it. If the DNS zone is on Cloudflare, Pages creates the record and issues the HTTPS certificate. Do not hardcode a domain in the repository; `VITE_SITE_URL` carries it.
6. Optional, in GitHub: **Settings → Branches → Branch protection** for `main`, requiring the **CI / Typecheck, test and build** check, so nothing reaches production without passing it.

> **Moving an existing Pages project from the Bun build:** change the **Build command** to `npm run build` and delete `BUN_VERSION` right before merging this change, then retry this pull request's preview build. The build settings apply to every branch, so until they match, the other branch's builds fail; the live site keeps serving its last good deployment meanwhile.

### Everyday flow

1. Work on a `feat/<slug>` or `chore/<slug>` branch and push it. Pages builds a preview at `https://<branch>.<project>.pages.dev`, and CI runs the checks.
2. Open a pull request into `main`. Merge when CI passes and the preview looks right.
3. The merge to `main` deploys production.

To roll back, open the project's **Deployments** list, choose an earlier production deployment and select **Rollback**.

### Manual deploys (optional)

The Git integration is the normal path. To upload a local build directly, for example to check a fix before pushing, use the deploy scripts. They need a Cloudflare login:

```sh
npx wrangler@4.147.0 login      # once, opens a browser
npm run deploy:preview          # preview deployment named after the current branch
npm run deploy                  # production (branch main) — prefer merging to main instead
```

Your Cloudflare credentials stay in Wrangler's local config; never commit them or put them in `.env` files.

### Checks after a deploy

```sh
curl -s https://<deployment>/en/articles/welcome/ | grep og:title          # the article's own title
curl -sI https://<deployment>/blog/welcome | grep -i location               # 301 to /articles/welcome/
curl -sI https://<deployment>/_astro/<any>.css | grep -i cache-control      # max-age=31536000, immutable
curl -s https://<deployment>/robots.txt
```

Every page is a file, so there is no single-page-app fallback: an unknown path gets `404.html` with status 404. `public/_headers` caches the fingerprinted `/_astro/*` files for a year and adds `nosniff`, `Referrer-Policy`, `X-Frame-Options` and `Permissions-Policy` to every response.

## Tests and verification

```sh
npm run typecheck && npm run test && npm run build
```

The same three run in GitHub Actions on every pull request. Browser end-to-end tests are not configured. Every page is rendered in the tests through Astro's container API and checked by role and text (`src/test/pages.test.ts`); the form island is tested in jsdom.
