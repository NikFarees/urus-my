import { expect, test, type Page } from '@playwright/test';

/**
 * End-to-end coverage for the homepage: the server-rendered directory that is
 * the page when JavaScript is unavailable, and the Pagefind-backed search that
 * replaces it when JavaScript is available.
 *
 * These run against the built output (see playwright.config.ts), which matters
 * more here than anywhere else on the site: Pagefind indexes `dist` in a
 * postbuild step, so a search that works in `astro dev` proves nothing at all.
 */

const BADGE_ONLINE = 'Boleh buat online';
const BADGE_COUNTER = 'Kena pergi kaunter';
const BADGE_MIXED = 'Ada pilihan online, ikut keadaan';

function input(page: Page) {
  return page.getByTestId('search-input');
}

function results(page: Page) {
  return page.getByTestId('search-results').getByTestId('procedure-card');
}

/** Type a query and wait for the search layer to settle on a result count. */
async function search(page: Page, query: string) {
  await input(page).fill(query);
  await expect(page.getByTestId('search-results')).toBeVisible();
}

function card(page: Page, id: string) {
  return page.getByTestId('search-results').locator(`[data-procedure-id="${id}"]`);
}

test.describe('homepage search', () => {
  test('a Malay term finds the procedure', async ({ page }) => {
    await page.goto('/');
    await search(page, 'perbaharui pasport');

    await expect(card(page, 'renew-pasport')).toBeVisible();
    await expect(card(page, 'renew-pasport')).toContainText('Perbaharui pasport Malaysia');
  });

  test('the English term finds the same procedure', async ({ page }) => {
    await page.goto('/');
    await search(page, 'renew passport');

    await expect(card(page, 'renew-pasport')).toBeVisible();
    // The site is Malay, so what a reader lands on is still the Malay title.
    await expect(card(page, 'renew-pasport')).toContainText('Perbaharui pasport Malaysia');
  });

  test('a colloquial term from the synonym map finds the procedure', async ({ page }) => {
    await page.goto('/');

    // `IC` is what people say. The page says `MyKad` and `kad pengenalan`.
    await search(page, 'IC');
    await expect(card(page, 'tukar-alamat-mykad')).toBeVisible();

    // `kompaun` is what the form says; `saman` is what people say.
    await search(page, 'saman');
    await expect(card(page, 'semak-bayar-saman')).toBeVisible();
  });

  test('a category term surfaces every procedure in that category', async ({ page }) => {
    // "identiti" names the category (`category: identiti` in frontmatter,
    // rendered as the label "Identiti"), and appears nowhere else on either
    // procedure's page: not in the title, not in the body, not in any document
    // item. The only way this query can find them is the aria-hidden block
    // ProcedurePage.astro renders for Pagefind, which carries the English title
    // and the Malay category label. If that block ever stopped being indexed,
    // this is the test that would catch it going quiet.
    await page.goto('/');
    await search(page, 'identiti');

    await expect(card(page, 'renew-pasport')).toBeVisible();
    await expect(card(page, 'tukar-alamat-mykad')).toBeVisible();
    // The traffic summons procedure is category `kenderaan`, not `identiti`.
    await expect(card(page, 'semak-bayar-saman')).toHaveCount(0);
  });

  test('a result carries the agency short name and the channel badge', async ({ page }) => {
    await page.goto('/');
    await search(page, 'tukar alamat');

    const result = card(page, 'tukar-alamat-mykad');
    await expect(result.getByTestId('card-agency')).toHaveText('JPN');
    await expect(result.getByTestId('card-badge')).toHaveText(BADGE_COUNTER);
  });

  test('a procedure with both online and counter variants is never badged online', async ({
    page,
  }) => {
    await page.goto('/');
    await search(page, 'pasport');

    const badge = card(page, 'renew-pasport').getByTestId('card-badge');
    await expect(badge).toHaveText(BADGE_MIXED);
    await expect(badge).not.toHaveText(BADGE_ONLINE);
  });

  test('the result count is announced, and a miss says so', async ({ page }) => {
    await page.goto('/');

    const status = page.getByTestId('search-status');
    await expect(status).toHaveAttribute('role', 'status');

    await search(page, 'pasport');
    await expect(status).toContainText('1 hasil');

    await input(page).fill('zzzzqqq');
    await expect(status).toContainText('Tiada hasil');
    await expect(results(page)).toHaveCount(0);
  });

  test('clearing the box brings the full directory back', async ({ page }) => {
    await page.goto('/');

    await search(page, 'pasport');
    await expect(page.getByTestId('directory')).toBeHidden();

    await input(page).fill('');
    await expect(page.getByTestId('directory')).toBeVisible();
    await expect(page.getByTestId('directory').getByTestId('procedure-card')).toHaveCount(3);
  });

  test('search is driven entirely from the keyboard', async ({ page }) => {
    await page.goto('/');

    // Reach the search box with Tab alone, no click anywhere.
    for (let press = 0; press < 10; press += 1) {
      if (await input(page).evaluate((node) => node === document.activeElement)) break;
      await page.keyboard.press('Tab');
    }
    await expect(input(page)).toBeFocused();

    await page.keyboard.type('pasport');
    await expect(results(page)).toHaveCount(1);

    // Down arrow moves from the box into the results, and focus is real focus,
    // so it is visible and Enter follows the link.
    await page.keyboard.press('ArrowDown');
    await expect(results(page).first()).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/prosedur\/renew-pasport\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Perbaharui pasport Malaysia');
  });

  test('arrow keys walk the result list and Escape returns to the box', async ({ page }) => {
    await page.goto('/');
    await input(page).focus();
    // Broad enough to return more than one row, so there is a list to walk.
    await page.keyboard.type('kad');
    await expect(results(page).nth(1)).toBeVisible();

    await page.keyboard.press('ArrowDown');
    await expect(results(page).first()).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(results(page).nth(1)).toBeFocused();

    await page.keyboard.press('ArrowUp');
    await expect(results(page).first()).toBeFocused();

    await page.keyboard.press('ArrowUp');
    await expect(input(page)).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    await expect(input(page)).toBeFocused();
  });
});

test.describe('homepage without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('lists every procedure, grouped by category', async ({ page }) => {
    await page.goto('/');

    const directory = page.getByTestId('directory');
    await expect(directory).toBeVisible();

    // Every procedure on the site is on the page, as a real link.
    await expect(directory.getByTestId('procedure-card')).toHaveCount(3);
    await expect(directory.locator('[data-procedure-id="renew-pasport"]')).toHaveAttribute(
      'href',
      '/prosedur/renew-pasport/',
    );
    await expect(directory.locator('[data-procedure-id="tukar-alamat-mykad"]')).toBeVisible();
    await expect(directory.locator('[data-procedure-id="semak-bayar-saman"]')).toBeVisible();

    // Grouped, and only the categories that actually have procedures.
    const groups = directory.getByTestId('category-group');
    await expect(groups).toHaveCount(2);
    await expect(groups.nth(0).getByRole('heading', { level: 2 })).toContainText('Identiti');
    await expect(groups.nth(1).getByRole('heading', { level: 2 })).toContainText('Kenderaan');

    // The identity group holds both identity procedures and neither of them
    // has leaked into the vehicle group.
    await expect(groups.nth(0).getByTestId('procedure-card')).toHaveCount(2);
    await expect(groups.nth(1).getByTestId('procedure-card')).toHaveCount(1);

    // Badges are server rendered too, so the list is useful, not just present.
    await expect(
      directory.locator('[data-procedure-id="renew-pasport"]').getByTestId('card-badge'),
    ).toHaveText(BADGE_MIXED);
    await expect(
      directory.locator('[data-procedure-id="semak-bayar-saman"]').getByTestId('card-badge'),
    ).toHaveText(BADGE_ONLINE);

    // A search box that cannot work must not sit there pretending it can.
    await expect(input(page)).toBeHidden();
    await expect(page.getByTestId('no-js-notice')).toBeVisible();
  });
});
