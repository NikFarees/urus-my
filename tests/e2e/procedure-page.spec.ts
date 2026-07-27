import { expect, test, type Page } from '@playwright/test';

/**
 * End-to-end coverage for the Malay procedure page.
 *
 * These run against `renew-pasport` on purpose: it has six variants whose
 * document lists genuinely differ, so neither the switcher nor the checklist
 * can be written as a two-state toggle and still pass.
 */

const PATH = '/prosedur/renew-pasport';

/** Variant ids as authored in src/content/procedures/renew-pasport.md, in file order. */
const COUNTER_VARIANT = 'kaunter-malaysia';
const SENIOR_VARIANT = 'warga-emas';
const ONLINE_VARIANT = 'online-malaysia';
const CHILD_VARIANT = 'kanak-kanak';
const SG_COUNTER_VARIANT = 'singapura-kaunter';
const SG_ONLINE_VARIANT = 'singapura-online';

const BADGE_ONLINE = 'Boleh buat online';
const BADGE_COUNTER = 'Kena pergi kaunter';

/** Item counts per variant, matching the frontmatter `documents` lists. */
const COUNTER_ITEMS = 2;
const ONLINE_ITEMS = 5;
const CHILD_ITEMS = 5;
const SG_COUNTER_ITEMS = 9;

function variantButton(page: Page, variantId: string) {
  return page.locator(`[data-testid="variant-switcher"] [data-variant-id="${variantId}"]`);
}

function checkboxes(page: Page) {
  return page.locator('[data-testid="document-checklist"] input[type="checkbox"]');
}

function itemLabels(page: Page) {
  return page.locator('[data-testid="document-checklist"] .checklist__label');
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

    await selectVariant(page, SG_COUNTER_VARIANT);
    await expect(badge).toHaveText(BADGE_COUNTER);

    await selectVariant(page, SG_ONLINE_VARIANT);
    await expect(badge).toHaveText(BADGE_ONLINE);

    await selectVariant(page, CHILD_VARIANT);
    await expect(badge).toHaveText(BADGE_COUNTER);

    await selectVariant(page, SENIOR_VARIANT);
    await expect(badge).toHaveText(BADGE_COUNTER);

    await selectVariant(page, COUNTER_VARIANT);
    await expect(badge).toHaveText(BADGE_COUNTER);
  });

  test('the switcher exposes one button per variant', async ({ page }) => {
    await page.goto(PATH);
    await expect(page.locator('[data-testid="variant-switcher"] [data-variant-id]')).toHaveCount(6);
  });

  test('switching variants replaces the checklist items themselves', async ({ page }) => {
    await page.goto(PATH);

    // The counter variant asks for two things and neither of them is a receipt.
    await expect(itemLabels(page)).toHaveText([
      'MyKad, atau Dokumen Pengenalan Sementara JPN.KPPK 09 kalau tiada MyKad',
      'Pasport Malaysia terakhir yang digunakan',
    ]);

    await selectVariant(page, ONLINE_VARIANT);
    await expect(itemLabels(page)).toHaveCount(ONLINE_ITEMS);
    await expect(page.getByTestId('document-checklist')).toContainText(
      'Cetakan resit bayaran MyOnline Passport',
    );
    // The counter-only wording is gone, not merely pushed further down.
    await expect(page.getByTestId('document-checklist')).not.toContainText(
      'Pasport Malaysia terakhir yang digunakan',
    );

    await selectVariant(page, SG_COUNTER_VARIANT);
    await expect(itemLabels(page)).toHaveCount(SG_COUNTER_ITEMS);
    await expect(page.getByTestId('document-checklist')).toContainText(
      'Cetakan slip temujanji STO atau emel temujanji',
    );
    await expect(page.getByTestId('document-checklist')).not.toContainText(
      'Cetakan resit bayaran MyOnline Passport',
    );

    await selectVariant(page, CHILD_VARIANT);
    await expect(itemLabels(page)).toHaveCount(CHILD_ITEMS);
    await expect(page.getByTestId('document-checklist')).toContainText('Sijil kelahiran pemohon');

    await selectVariant(page, COUNTER_VARIANT);
    await expect(itemLabels(page)).toHaveCount(COUNTER_ITEMS);
  });

  test('the Singapore items never show on a Malaysian counter variant', async ({ page }) => {
    await page.goto(PATH);

    const singaporeOnly = 'Kad IC, Pass, Work Pass atau surat In-Principle Approval';
    const checklist = page.getByTestId('document-checklist');

    await expect(checklist).not.toContainText(singaporeOnly);

    await selectVariant(page, SENIOR_VARIANT);
    await expect(checklist).not.toContainText(singaporeOnly);

    await selectVariant(page, SG_COUNTER_VARIANT);
    await expect(checklist).toContainText(singaporeOnly);
  });

  test('the checklist names the variant it belongs to', async ({ page }) => {
    await page.goto(PATH);

    const scope = page.getByTestId('checklist-scope');
    await expect(scope).toContainText('umur 18 hingga 59');

    await selectVariant(page, SENIOR_VARIANT);
    await expect(scope).toContainText('60 tahun ke atas');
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

  test('a 60 and over applicant is never shown the 18 to 59 rate', async ({ page }) => {
    await page.goto(PATH);

    await selectVariant(page, SENIOR_VARIANT);

    const fee = page.getByTestId('summary-fee');
    await expect(fee).toContainText('RM100');
    await expect(fee).toContainText('RM175');
    await expect(fee).not.toContainText('RM350');
  });

  test('each Singapore channel carries one duration, not both', async ({ page }) => {
    await page.goto(PATH);

    const duration = page.getByTestId('summary-duration');

    await selectVariant(page, SG_COUNTER_VARIANT);
    await expect(duration).toContainText('hari bekerja berikutnya');
    await expect(duration).not.toContainText('4 minggu');
    await expect(page.getByTestId('online-badge')).toHaveText(BADGE_COUNTER);

    await selectVariant(page, SG_ONLINE_VARIANT);
    await expect(duration).toContainText('4 minggu');
    await expect(duration).not.toContainText('hari bekerja berikutnya');
    await expect(page.getByTestId('online-badge')).toHaveText(BADGE_ONLINE);
  });

  test('tick state survives a reload', async ({ page }) => {
    await page.goto(PATH);

    await selectVariant(page, ONLINE_VARIANT);
    await checkboxes(page).nth(0).check();
    await checkboxes(page).nth(2).check();

    await page.reload();

    await expect(checkboxes(page).nth(0)).toBeChecked();
    await expect(checkboxes(page).nth(1)).not.toBeChecked();
    await expect(checkboxes(page).nth(2)).toBeChecked();
  });

  test('the selected variant survives a reload', async ({ page }) => {
    await page.goto(PATH);

    await selectVariant(page, SG_COUNTER_VARIANT);
    await page.reload();

    await expect(variantButton(page, SG_COUNTER_VARIANT)).toHaveAttribute('aria-pressed', 'true');
    await expect(variantButton(page, COUNTER_VARIANT)).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('summary-fee')).toContainText('SGD');
    await expect(itemLabels(page)).toHaveCount(SG_COUNTER_ITEMS);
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

  test('two variants with the same item count still keep separate ticks', async ({ page }) => {
    // `online-malaysia` and `kanak-kanak` both have five items, so a tick can
    // only stay in its own lane because the storage key differs, not because
    // the stored item count happens to differ.
    await page.goto(PATH);

    await selectVariant(page, ONLINE_VARIANT);
    await checkboxes(page).nth(3).check();

    await selectVariant(page, CHILD_VARIANT);
    await expect(checkboxes(page)).toHaveCount(CHILD_ITEMS);
    await expect(checkboxes(page).nth(3)).not.toBeChecked();

    await selectVariant(page, ONLINE_VARIANT);
    await expect(checkboxes(page).nth(3)).toBeChecked();
  });

  test('a changed document list of the same length does not restore stale ticks', async ({
    page,
  }) => {
    // Ticks are stored against an identity hash of the document strings, not
    // just their count. Editing a variant's wording without changing the length
    // must therefore drop the old ticks rather than reapply them to new rows.
    await page.goto(PATH);

    await selectVariant(page, ONLINE_VARIANT);
    await checkboxes(page).nth(1).check();
    await expect(checkboxes(page).nth(1)).toBeChecked();

    // Simulate the content being edited: keep the stored count and ticks, but
    // corrupt the identity hash so it no longer matches the list on screen.
    const tampered = await page.evaluate(() => {
      const key = 'urus:ticks:renew-pasport:online-malaysia';
      const raw = window.localStorage.getItem(key);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as { h?: unknown };
      if (typeof parsed.h !== 'string') return false;
      parsed.h = 'stale00';
      window.localStorage.setItem(key, JSON.stringify(parsed));
      return true;
    });
    expect(tampered).toBe(true);

    await page.reload();
    await selectVariant(page, ONLINE_VARIANT);

    await expect(checkboxes(page)).toHaveCount(ONLINE_ITEMS);
    for (const box of await checkboxes(page).all()) {
      await expect(box).not.toBeChecked();
    }
  });

  test('the clear control empties only the current variant', async ({ page }) => {
    await page.goto(PATH);

    await checkboxes(page).nth(0).check();
    await checkboxes(page).nth(1).check();

    await selectVariant(page, ONLINE_VARIANT);
    await checkboxes(page).nth(2).check();

    await page.getByTestId('clear-ticks').click();

    await expect(checkboxes(page).nth(2)).not.toBeChecked();
    await expect(checkboxes(page)).toHaveCount(ONLINE_ITEMS);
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

  test('renders the first variant summary and that variant own checklist', async ({ page }) => {
    await page.goto(PATH);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Perbaharui pasport Malaysia');

    // Proof that scripting really is off: the two controls the enhancement
    // script enables are still in their server-rendered, inert state.
    await expect(variantButton(page, ONLINE_VARIANT)).toBeDisabled();
    await expect(page.getByTestId('clear-ticks')).toBeHidden();

    // Summary panel is server-rendered for the first variant.
    await expect(page.getByTestId('online-badge')).toHaveText(BADGE_COUNTER);
    await expect(page.getByTestId('summary-fee')).toContainText('RM200 untuk pasport 5 tahun');
    await expect(page.getByTestId('summary-duration')).toContainText('1 jam selepas bayaran');
    await expect(page.getByTestId('official-link')).toHaveAttribute(
      'href',
      'https://www.imi.gov.my/index.php/perkhidmatan-utama/pasport/pasport-malaysia-antarabangsa/',
    );

    // The checklist is the first variant's own list, not a union of all six.
    await expect(itemLabels(page)).toHaveText([
      'MyKad, atau Dokumen Pengenalan Sementara JPN.KPPK 09 kalau tiada MyKad',
      'Pasport Malaysia terakhir yang digunakan',
    ]);
    await expect(page.getByTestId('checklist-scope')).toContainText('umur 18 hingga 59');

    // The rest of the body sections are there too, and the checklist sits
    // between eligibility and the steps where the body used to carry it.
    await expect(page.getByRole('heading', { level: 2, name: 'Jebakan biasa' })).toBeVisible();
    const headings = await page.getByRole('heading', { level: 2 }).allInnerTexts();
    expect(headings).toEqual([
      'Ringkasan',
      'Pilih keadaan anda',
      'Siapa layak',
      'Dokumen kena bawa',
      'Langkah',
      'Jebakan biasa',
      'Rujukan rasmi',
    ]);
  });
});
