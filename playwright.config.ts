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
    /**
     * Pin the build clock so page staleness is decided by a fixed date, not by
     * the calendar date CI runs on. 2026-12-01 is chosen so `renew-pasport`
     * (verified 2026-07-23, stale from 2027-01-24) is fresh at build while
     * `tukar-alamat-mykad` (verified 2026-04-17, stale from 2026-10-18) is
     * stale at build. The freshness tests rely on exactly that split. The env
     * var only applies to the build; production builds leave it unset.
     */
    command: 'URUS_BUILD_NOW=2026-12-01 npm run build && npm run preview',
    port: 4321,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  use: {
    baseURL: 'http://localhost:4321',
  },
});
