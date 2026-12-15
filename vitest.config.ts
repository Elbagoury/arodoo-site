/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

/*
 * Unit and page tests. `getViteConfig` gives the tests Astro's own Vite setup, so `.astro`
 * pages render through the container API and `astro:content` reads the real articles.
 * Tests run in Node; the React island's test opts into jsdom itself.
 */
export default getViteConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    globalSetup: ['./src/test/sync-content.ts'],
  },
});
