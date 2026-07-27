import { expect, test, type Page } from '@playwright/test';

/**
 * End-to-end coverage for the English routes and the language switch.
 *
 * The English side mirrors the Malay side: it renders the same procedure with
 * English body prose and an English checklist, but inherits every
 * language-neutral value (fee, duration, channel, official link) from the Malay
 * source of truth. These tests hold that mirror in place and check the two
 * things a bilingual reader relies on: the switch lands on the same page, and
 * work done in one language is not lost in the other.
 */

const MS_PROC = '/prosedur/renew-pasport';
const EN_PROC = '/en/procedure/renew-pasport';
const ONLINE_VARIANT = 'online-malaysia';

function variantButton(page: Page, variantId: string) {
  return page.locator(`[data-testid="variant-switcher"] [data-variant-id="${variantId}"]`);
}

function checkboxes(page: Page) {
  return page.locator('[data-testid="document-checklist"] input[type="checkbox"]');
}

function itemLabels(page: Page) {
  return page.locator('[data-testid="document-checklist"] .checklist__label');
}

test.describe('language switch', () => {
  test('switching from a procedure page lands on the same procedure', async ({ page }) => {
    await page.goto(MS_PROC);
    await page.getByTestId('language-switch').click();
    await expect(page).toHaveURL(/\/en\/procedure\/renew-pasport\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Renew a Malaysian passport');

    // And back again to the Malay page for the same procedure.
    await page.getByTestId('language-switch').click();
    await expect(page).toHaveURL(/\/prosedur\/renew-pasport\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Perbaharui pasport Malaysia');
  });

  test('the fee shown is identical in both languages', async ({ page }) => {
    await page.goto(MS_PROC);
    const msFee = await page.getByTestId('summary-fee').textContent();

    await page.goto(EN_PROC);
    const enFee = await page.getByTestId('summary-fee').textContent();

    expect(enFee).toBe(msFee);
    // And it is a real value, not two empty strings agreeing with each other.
    expect((enFee ?? '').trim()).toContain('RM200');
  });

  test('switching from the homepage lands on the other homepage', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('language-switch').click();
    await expect(page).toHaveURL(/\/en\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'What do you need to sort out today?',
    );

    await page.getByTestId('language-switch').click();
    await expect(page).toHaveURL(/localhost:4321\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nak urus apa hari ni?');
  });
});

test.describe('hreflang alternates', () => {
  const cases = [
    { path: MS_PROC, ms: '/prosedur/renew-pasport/', en: '/en/procedure/renew-pasport/' },
    { path: EN_PROC, ms: '/prosedur/renew-pasport/', en: '/en/procedure/renew-pasport/' },
    { path: '/', ms: '/', en: '/en/' },
    { path: '/en/', ms: '/', en: '/en/' },
  ];

  for (const { path, ms, en } of cases) {
    test(`${path} points at both language versions`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('link[rel="alternate"][hreflang="ms"]')).toHaveAttribute(
        'href',
        `https://urus.my${ms}`,
      );
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
        'href',
        `https://urus.my${en}`,
      );
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
        'href',
        `https://urus.my${ms}`,
      );
    });
  }
});

test.describe('English procedure page', () => {
  test('renders the checklist in English', async ({ page }) => {
    await page.goto(EN_PROC);

    // The first (server-rendered) variant is the Malaysian counter, aged 18 to 59.
    await expect(itemLabels(page)).toHaveText([
      'MyKad, or the JPN.KPPK 09 temporary identification document if you have no MyKad',
      'The last Malaysian passport you used',
    ]);

    // Switching variants still swaps the English list, not the Malay one.
    await variantButton(page, ONLINE_VARIANT).click();
    await expect(variantButton(page, ONLINE_VARIANT)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('document-checklist')).toContainText(
      'A printout of the MyOnline Passport payment receipt',
    );
  });

  test('inherits the online badge verdict from the Malay source', async ({ page }) => {
    await page.goto(EN_PROC);
    // First variant is a counter variant, so the English badge is the counter one.
    await expect(page.getByTestId('online-badge')).toHaveText('Counter visit needed');

    await variantButton(page, ONLINE_VARIANT).click();
    await expect(page.getByTestId('online-badge')).toHaveText('Can be done online');
  });
});

test.describe('shared tick state across languages', () => {
  test('ticks set on the Malay page are visible on the English page', async ({ page }) => {
    await page.goto(MS_PROC);

    // Pick a specific variant and tick two of its documents on the Malay page.
    await variantButton(page, ONLINE_VARIANT).click();
    await expect(variantButton(page, ONLINE_VARIANT)).toHaveAttribute('aria-pressed', 'true');
    await checkboxes(page).nth(0).check();
    await checkboxes(page).nth(2).check();

    // Cross to the English page for the same procedure. The variant is restored
    // from the shared key, and the ticks come with it, keyed by the same
    // language-neutral procedure id and variant id.
    await page.goto(EN_PROC);
    await expect(variantButton(page, ONLINE_VARIANT)).toHaveAttribute('aria-pressed', 'true');

    // The checklist is in English...
    await expect(page.getByTestId('document-checklist')).toContainText(
      'A printout of the MyOnline Passport payment receipt',
    );
    // ...and the same rows are still ticked.
    await expect(checkboxes(page).nth(0)).toBeChecked();
    await expect(checkboxes(page).nth(1)).not.toBeChecked();
    await expect(checkboxes(page).nth(2)).toBeChecked();
  });
});

test.describe('English homepage search', () => {
  test('finds a procedure by an English term and links to the English page', async ({ page }) => {
    await page.goto('/en/');
    await page.getByTestId('search-input').fill('renew passport');
    await expect(page.getByTestId('search-results')).toBeVisible();

    const result = page.getByTestId('search-results').locator('[data-procedure-id="renew-pasport"]');
    await expect(result).toBeVisible();
    // English UI: the card shows the English title and links to the English route.
    await expect(result).toContainText('Renew a Malaysian passport');
    await expect(result).toHaveAttribute('href', '/en/procedure/renew-pasport/');
  });

  test('finds a procedure by a Malay term too, from the one shared index', async ({ page }) => {
    await page.goto('/en/');
    await page.getByTestId('search-input').fill('perbaharui pasport');
    await expect(page.getByTestId('search-results')).toBeVisible();
    await expect(
      page.getByTestId('search-results').locator('[data-procedure-id="renew-pasport"]'),
    ).toBeVisible();
  });
});
