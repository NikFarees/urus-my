import { expect, test } from '@playwright/test';

/**
 * The service worker is the offline promise of the site: a procedure read once
 * in good signal must open again in a government queue with none. These tests
 * run against the built output and the preview server (see playwright.config),
 * because the worker is emitted at build time and served from the site origin,
 * so `astro dev` proves nothing about it.
 *
 * Service worker tests are famously flaky when they wait on wall-clock time, so
 * every wait here gates on a real event: `navigator.serviceWorker.ready`, and a
 * poll of the Cache Storage for the page's own entry. Nothing sleeps.
 */

const PROCEDURE = '/prosedur/renew-pasport/';

test.describe('service worker', () => {
  test('is served from the site origin and registers without error', async ({ page }) => {
    const response = await page.request.get('/sw.js');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type'] ?? '').toContain('javascript');
    const body = await response.text();
    // The build stamped in a real version and a shell precache list.
    expect(body).not.toContain('__VERSION__');
    expect(body).not.toContain('__PRECACHE__');
    // The build stamped the shell precache list in: both homepages at least.
    expect(body).toMatch(/PRECACHE_URLS\s*=\s*\[[^\]]*"\/en\/"/);

    await page.goto(PROCEDURE);
    const state = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return reg.active?.state ?? null;
    });
    // `ready` resolves with an active worker; it may report as activating for an
    // instant before activated. Either proves it registered and came up cleanly.
    expect(['activating', 'activated']).toContain(state);
  });

  test('serves a previously visited procedure page while offline', async ({ page, context }) => {
    // First visit, online: register and activate the worker.
    await page.goto(PROCEDURE);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });

    // A reload now goes through the worker, so the page and its assets land in
    // the runtime cache. Wait until the page's own HTML is actually stored,
    // rather than assuming the first fetch populated it.
    await page.reload();
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.waitForFunction(async () => {
      const names = await caches.keys();
      for (const name of names) {
        const cache = await caches.open(name);
        if (await cache.match(location.href)) return true;
      }
      return false;
    });

    // Now cut the network and load again. The worker must answer from cache.
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Perbaharui pasport');
    await expect(page.getByTestId('document-checklist')).toBeVisible();
    await context.setOffline(false);
  });

  test('precaches the shell so a homepage never visited opens offline', async ({
    page,
    context,
  }) => {
    // Visit a procedure so the worker installs and precaches the shell, without
    // ever loading the English homepage.
    await page.goto(PROCEDURE);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.waitForFunction(async () => {
      const names = await caches.keys();
      for (const name of names) {
        const cache = await caches.open(name);
        if (await cache.match('/en/')) return true;
      }
      return false;
    });

    await context.setOffline(true);
    await page.goto('/en/');
    await expect(page.getByTestId('directory')).toBeVisible();
    await context.setOffline(false);
  });
});
