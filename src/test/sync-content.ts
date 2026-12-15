/**
 * Vitest global setup: load the articles before any test imports `astro:content`.
 *
 * Under Vitest, Astro reads collections from its dev store (`.astro/data-store.json`), which
 * only `astro dev` writes. `astro sync` loads the content into the build store in `cacheDir`;
 * copying it across gives the tests the same articles a build would see. It replaces the
 * dev store, so a running `astro dev` re-syncs its own on the next content change.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export default function setup(): void {
  const root = path.resolve(__dirname, '../..');
  try {
    execFileSync(path.join(root, 'node_modules/.bin/astro'), ['sync'], { cwd: root, stdio: ['ignore', 'ignore', 'pipe'] });
  } catch (error) {
    // Show Astro's own message (a bad front matter names the file), not a bare "Command failed".
    const stderr = (error as { stderr?: Buffer }).stderr?.toString().trim();
    throw new Error(`astro sync failed${stderr ? `:\n${stderr}` : ''}`);
  }
  fs.mkdirSync(path.join(root, '.astro'), { recursive: true });
  fs.copyFileSync(
    path.join(root, 'node_modules/.astro/data-store.json'),
    path.join(root, '.astro/data-store.json'),
  );
}
