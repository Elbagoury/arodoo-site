import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import autoprefixer from 'autoprefixer';
import tailwindcss from 'tailwindcss';
import { loadEnv } from 'vite';
import tailwindConfig from './tailwind.config.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));

/*
 * arodoo public website: a static Astro build, one HTML file per page and language, with no
 * server and no adapter. Cloudflare Pages serves `dist`.
 *
 * `VITE_SITE_URL` (see `.env.example`) becomes `site`, which canonical links, the sitemap
 * and the RSS feeds need. Without it none of them are written.
 */
const mode = process.argv.includes('dev') ? 'development' : 'production';
const env = loadEnv(mode, root, 'VITE_');
const site = (env.VITE_SITE_URL ?? '').trim().replace(/\/+$/, '') || undefined;
if (site && !/^https?:\/\/[^/]+/.test(site)) {
  throw new Error(`VITE_SITE_URL must start with https:// or http://, got "${site}"`);
}

/*
 * Tailwind 3 runs as a PostCSS plugin configured here rather than in a `postcss.config.js`.
 * Importing the config makes it part of this file: editing it restarts the dev server with
 * the new values, where Tailwind's own `require()` of an ES module config would keep the
 * first version it loaded. Content globs are made absolute so the result does not depend on
 * the directory the server was started from.
 */
const tailwind = tailwindcss({
  ...tailwindConfig,
  content: tailwindConfig.content.map((glob) => path.resolve(root, glob)),
});

export default defineConfig({
  site,
  // Every page is a folder with an index.html; links end in "/" so they need no redirect.
  trailingSlash: 'always',
  integrations: [
    react(),
    ...(site
      ? [
          sitemap({
            filter: (page) => !page.endsWith('/404/'),
            i18n: { defaultLocale: 'ar', locales: { ar: 'ar', en: 'en' } },
          }),
        ]
      : []),
  ],
  vite: {
    css: {
      postcss: { plugins: [tailwind, autoprefixer()] },
    },
    server: {
      watch: { ignored: ['**/.wrangler/**', '**/dist/**', '**/.claude/**', '**/.github/**'] },
    },
  },
});
