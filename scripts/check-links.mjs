#!/usr/bin/env node
/**
 * Every internal link in the built site leads to a page or file that exists.
 *
 *   npm run build && node scripts/check-links.mjs
 *
 * Reads `dist/`, collects each `href` and `src` that starts with "/", and checks it against
 * the built files (`/x/` → `dist/x/index.html`). Exits 1 and lists the broken ones.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist');
const pages = [];
(function walk(dir) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, d.name);
    if (d.isDirectory()) walk(full);
    else if (d.name.endsWith('.html')) pages.push(full);
  }
})(root);

const exists = (url) => {
  const clean = decodeURIComponent(url.split(/[?#]/)[0]);
  const file = path.join(root, clean);
  return fs.existsSync(clean.endsWith('/') ? path.join(file, 'index.html') : file);
};

const broken = new Map();
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  for (const [, url] of html.matchAll(/\s(?:href|src)="(\/[^"/][^"]*|\/)"/g)) {
    if (!exists(url)) broken.set(url, path.relative(root, page));
  }
}
for (const [url, page] of broken) console.log(`${url}  (in ${page})`);
console.log(`${pages.length} pages, ${broken.size} broken links`);
process.exit(broken.size > 0 ? 1 : 0);
