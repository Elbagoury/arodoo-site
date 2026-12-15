/**
 * Public site configuration, read at build time.
 *
 * This is the only file that reads `import.meta.env`. The values are baked into the static
 * pages, and only what a page renders reaches the browser, so nothing secret belongs here.
 * Set them in `.env.local` for local work and in the Cloudflare Pages dashboard for each
 * environment (see `.env.example` and README.md).
 */

/**
 * Where the registration request is sent, as a `mailto:` address.
 *
 * Empty means no delivery mechanism is configured. The registration form then says so and
 * does not pretend to send anything.
 */
export const CONTACT_EMAIL = String(import.meta.env.VITE_CONTACT_EMAIL ?? '').trim();

/**
 * The site's public address, e.g. `https://example.com`, with no trailing slash.
 *
 * `astro.config.mjs` reads the same variable for `site`, which the sitemap, the RSS feeds
 * and canonical links need. Empty means none of them exist, so the pages do not link a feed.
 */
export const SITE_URL = String(import.meta.env.VITE_SITE_URL ?? '').trim().replace(/\/+$/, '');
