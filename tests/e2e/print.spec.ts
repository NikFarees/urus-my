import { expect, test } from '@playwright/test';

/**
 * The print stylesheet turns a procedure page into a single clean sheet a reader
 * can carry to the counter: the summary panel and the currently selected
 * variant's checklist are kept, and the site chrome (header, footer, the variant
 * switcher, the interactive clear button) is dropped. The checkboxes print as
 * empty squares to tick with a pen, never reflecting a state held in the DOM by
 * script, so a page whose boxes were ticked on screen still prints blank squares.
 */

const PATH = '/prosedur/renew-pasport';

test.describe('print stylesheet', () => {
  test('drops the chrome and keeps the summary and checklist', async ({ page }) => {
    await page.goto(PATH);
    await page.emulateMedia({ media: 'print' });

    // Chrome is gone.
    await expect(page.locator('.site-header')).toBeHidden();
    await expect(page.locator('.site-footer')).toBeHidden();
    await expect(page.getByTestId('variant-switcher')).toBeHidden();
    await expect(page.getByTestId('clear-ticks')).toBeHidden();

    // The reader's content stays.
    await expect(page.getByTestId('summary-panel')).toBeVisible();
    await expect(page.getByTestId('document-checklist')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('prints empty squares regardless of the on-screen checked state', async ({ page }) => {
    await page.goto(PATH);

    // Tick a box on screen, so its checked state lives in the DOM.
    const firstBox = page.locator('[data-testid="document-checklist"] input[type="checkbox"]').first();
    await firstBox.check();
    await expect(firstBox).toBeChecked();

    await page.emulateMedia({ media: 'print' });

    // The real checkbox control is not what prints...
    await expect(firstBox).toBeHidden();

    // ...and the ticked label is not struck through on paper (the empty square is
    // drawn by CSS instead, so the printed list is blank for a pen).
    const label = page.locator('[data-testid="document-checklist"] .checklist__label').first();
    const decoration = await label.evaluate(
      (el) => getComputedStyle(el).textDecorationLine,
    );
    expect(decoration).toBe('none');
  });

  test('the homepage search box is dropped from print', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });
    await expect(page.getByTestId('search-region')).toBeHidden();
  });
});

test.describe('print without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('prints the first variant checklist as empty squares', async ({ page }) => {
    await page.goto(PATH);
    await page.emulateMedia({ media: 'print' });

    await expect(page.locator('.site-header')).toBeHidden();
    await expect(page.getByTestId('document-checklist')).toBeVisible();
    // The first variant's own list, server rendered, is what prints.
    await expect(
      page.locator('[data-testid="document-checklist"] .checklist__label'),
    ).toHaveText([
      'MyKad, atau Dokumen Pengenalan Sementara JPN.KPPK 09 kalau tiada MyKad',
      'Pasport Malaysia terakhir yang digunakan',
    ]);
  });
});
