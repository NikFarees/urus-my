import { defineConfig } from '@playwright/test';

/**
 * The e2e suite runs against the built static output, not the dev server, so
 * `webServer` builds first and then previews `dist/`. Testing the dev server
 * would let a build-only failure (or a script Astro only bundles in production)
 * pass here and break in production.
 */
export default defineConfig({
  testDir: './tests/e2e',
  webServer: {
    command: 'npm run build && npm run preview',
    port: 4321,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  use: {
    baseURL: 'http://localhost:4321',
  },
});
