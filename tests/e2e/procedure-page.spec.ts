import { expect, test, type Page } from '@playwright/test';

/**
 * End-to-end coverage for the Malay procedure page.
 *
 * These run against `renew-pasport` on purpose: it has four variants, so the
 * switcher cannot be written as a two-state toggle and still pass.
 */

const PATH = '/prosedur/renew-pasport';

/** Variant ids as authored in src/content/procedures/renew-pasport.md, in file order. */
const COUNTER_VARIANT = 'kaunter-malaysia';
const ONLINE_VARIANT = 'online-malaysia';
const OVERSEAS_VARIANT = 'luar-negara';
const CHILD_VARIANT = 'kanak-kanak';

const BADGE_ONLINE = 'Boleh buat online';
const BADGE_COUNTER = 'Kena pergi kaunter';

function variantButton(page: Page, variantId: string) {
  return page.locator(`[data-testid="variant-switcher"] [data-variant-id="${variantId}"]`);
}

function checkboxes(page: Page) {
  return page.locator('[data-testid="document-checklist"] input[type="checkbox"]');
}

async function selectVariant(page: Page, variantId: string) {
  await variantButton(page, variantId).click();
  await expect(variantButton(page, variantId)).toHaveAttribute('aria-pressed', 'true');
}

test.describe('procedure page', () => {
  test('summary badge reflects can_do_online for every variant', async ({ page }) => {
    await page.goto(PATH);

    const badge = page.getByTestId('online-badge');

    // First variant is server-rendered, so the badge is correct before any click.
    await expect(badge).toHaveText(BADGE_COUNTER);

    await selectVariant(page, ONLINE_VARIANT);
    await expect(badge).toHaveText(BADGE_ONLINE);

    await selectVariant(page, OVERSEAS_VARIANT);
    await expect(badge).toHaveText(BADGE_ONLINE);

    await selectVariant(page, CHILD_VARIANT);
    await expect(badge).toHaveText(BADGE_COUNTER);

    await selectVariant(page, COUNTER_VARIANT);
    await expect(badge).toHaveText(BADGE_COUNTER);
  });

  test('the switcher exposes one button per variant', async ({ page }) => {
    await page.goto(PATH);
    await expect(page.locator('[data-testid="variant-switcher"] [data-variant-id]')).toHaveCount(4);
  });

  test('switching variants updates the fee and the checklist together', async ({ page }) => {
    await page.goto(PATH);

    const fee = page.getByTestId('summary-fee');
    const duration = page.getByTestId('summary-duration');
    const officialLink = page.getByTestId('official-link');

    const counterFee = await fee.textContent();
    const counterDuration = await duration.textContent();
    const counterHref = await officialLink.getAttribute('href');

    // Tick the first document while the counter variant is active.
    await checkboxes(page).first().check();
    await expect(checkboxes(page).first()).toBeChecked();

    await selectVariant(page, ONLINE_VARIANT);

    // Fee, duration and official link all move with the variant...
    await expect(fee).not.toHaveText(counterFee ?? '');
    await expect(fee).toContainText('RM200');
    await expect(duration).not.toHaveText(counterDuration ?? '');
    await expect(officialLink).not.toHaveAttribute('href', counterHref ?? '');

    // ...and the checklist moves with it in the same interaction.
    await expect(checkboxes(page).first()).not.toBeChecked();
  });

  test('tick state survives a reload', async ({ page }) => {
    await page.goto(PATH);

    await checkboxes(page).nth(0).check();
    await checkboxes(page).nth(2).check();

    await page.reload();

    await expect(checkboxes(page).nth(0)).toBeChecked();
    await expect(checkboxes(page).nth(1)).not.toBeChecked();
    await expect(checkboxes(page).nth(2)).toBeChecked();
  });

  test('the selected variant survives a reload', async ({ page }) => {
    await page.goto(PATH);

    await selectVariant(page, OVERSEAS_VARIANT);
    await page.reload();

    await expect(variantButton(page, OVERSEAS_VARIANT)).toHaveAttribute('aria-pressed', 'true');
    await expect(variantButton(page, COUNTER_VARIANT)).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('summary-fee')).toContainText('SGD');
  });

  test('tick state does not leak across variants', async ({ page }) => {
    await page.goto(PATH);

    await checkboxes(page).nth(0).check();

    await selectVariant(page, CHILD_VARIANT);
    await expect(checkboxes(page).nth(0)).not.toBeChecked();

    await checkboxes(page).nth(1).check();

    await selectVariant(page, COUNTER_VARIANT);
    await expect(checkboxes(page).nth(0)).toBeChecked();
    await expect(checkboxes(page).nth(1)).not.toBeChecked();

    // And it still holds across a reload, i.e. the keys really are separate.
    await page.reload();
    await selectVariant(page, CHILD_VARIANT);
    await expect(checkboxes(page).nth(0)).not.toBeChecked();
    await expect(checkboxes(page).nth(1)).toBeChecked();
  });

  test('the clear control empties only the current variant', async ({ page }) => {
    await page.goto(PATH);

    await checkboxes(page).nth(0).check();
    await checkboxes(page).nth(1).check();

    await selectVariant(page, ONLINE_VARIANT);
    await checkboxes(page).nth(2).check();

    await page.getByTestId('clear-ticks').click();

    await expect(checkboxes(page).nth(2)).not.toBeChecked();
    await expect(checkboxes(page)).toHaveCount(10);
    for (const box of await checkboxes(page).all()) {
      await expect(box).not.toBeChecked();
    }

    await selectVariant(page, COUNTER_VARIANT);
    await expect(checkboxes(page).nth(0)).toBeChecked();
    await expect(checkboxes(page).nth(1)).toBeChecked();

    // Survives a reload: clearing removed the online key, not the counter key.
    await page.reload();
    await expect(checkboxes(page).nth(0)).toBeChecked();
    await selectVariant(page, ONLINE_VARIANT);
    await expect(checkboxes(page).nth(2)).not.toBeChecked();
  });
});

test.describe('procedure page without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('renders the first variant summary and the full checklist', async ({ page }) => {
    await page.goto(PATH);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Perbaharui pasport Malaysia');

    // Proof that scripting really is off: the two controls the enhancement
    // script enables are still in their server-rendered, inert state.
    await expect(variantButton(page, ONLINE_VARIANT)).toBeDisabled();
    await expect(page.getByTestId('clear-ticks')).toBeHidden();

    // Summary panel is server-rendered for the first variant.
    await expect(page.getByTestId('online-badge')).toHaveText(BADGE_COUNTER);
    await expect(page.getByTestId('summary-fee')).toContainText('RM200 untuk 5 tahun');
    await expect(page.getByTestId('summary-duration')).toContainText('1 jam selepas bayaran');
    await expect(page.getByTestId('official-link')).toHaveAttribute(
      'href',
      'https://www.imi.gov.my/index.php/perkhidmatan-utama/pasport/pasport-malaysia-antarabangsa/',
    );

    // The whole checklist is present, not a JS-built subset.
    await expect(checkboxes(page)).toHaveCount(10);
    await expect(page.getByTestId('document-checklist')).toContainText(
      'Pasport Malaysia terakhir yang digunakan',
    );

    // The rest of the body sections are there too.
    await expect(page.getByRole('heading', { level: 2, name: 'Jebakan biasa' })).toBeVisible();
  });
});
