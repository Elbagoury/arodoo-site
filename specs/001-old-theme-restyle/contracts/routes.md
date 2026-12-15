# Contract: Public routes

Arabic is at `/` with no prefix; English is under `/en/`. Every row exists for both languages unless the entry exists in only one.

| Route | Page | Source |
|-------|------|--------|
| `/` | Home | i18n |
| `/pricing` | Pricing | i18n |
| `/e-invoicing` | ZATCA e-invoicing explainer + wave table | i18n + `zatcaWaves.ts` |
| `/partners` | Accountants and firms | i18n |
| `/register` | Demo request (`mailto:`) | existing |
| `/products`, `/products/<slug>` | Product listing / page | `<lang>/products` |
| `/industries`, `/industries/<slug>` | Industry listing / page | `<lang>/industries` |
| `/articles`, `/articles/page/<n>`, `/articles/<slug>`, `/articles/rss.xml` | Articles | `<lang>/articles` |
| `/glossary`, `/glossary/<slug>` | Glossary A–Z / term | `<lang>/glossary` |
| `/docs`, `/docs/<path…>` | Docs with sidebar tree | `<lang>/docs` |
| `/tools`, `/tools/<slug>` | Tools listing / tool | `<lang>/tools` |
| `/vs/<slug>` | Comparison | `<lang>/vs` |
| `/terms`, `/privacy` | Legal | `<lang>/pages` |
| `/search.json` | Quick-search index | build |
| `/404` | Not found | existing |

Every page includes:
- `<link rel="canonical">` built from `VITE_SITE_URL`
- `hreflang` alternates `ar`, `en` and `x-default` only when a counterpart exists
- an entry in the sitemap

Redirects (`public/_redirects`):
- the existing `/blog*` redirects
- `/ar/<page>.html` → `/<page>` and `/en/<page>.html` → `/en/<page>` for pricing, products, industries, zatca (→ `/e-invoicing`), docs, glossary, articles, tools, partners, terms, privacy, demo (→ `/register`)
