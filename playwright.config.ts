import { defineConfig } from '@playwright/test';

/**
 * Minimal Playwright config so `npm run test:e2e` is wired up per Task 1's
 * npm-script requirement. The actual e2e suite is added in Task 2 onward.
 */
export default defineConfig({
  testDir: './tests/e2e',
  webServer: {
    command: 'npm run preview',
    port: 4321,
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: 'http://localhost:4321',
  },
});
