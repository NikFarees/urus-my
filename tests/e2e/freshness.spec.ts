import { expect, test } from '@playwright/test';

/**
 * End-to-end coverage for the trust machinery: when the page was last checked,
 * whether that check has gone stale, where the numbers came from when they came
 * from somewhere unusual, and how a reader reports a mistake.
 *
 * Two procedures are used on purpose. `renew-pasport` carries no `source_note`,
 * so it proves the caveat is absent when there is nothing to disclose.
 * `tukar-alamat-mykad` carries one, because JPN's own site was unreachable when
 * it was checked and the values came from Internet Archive captures.
 */

const PASSPORT = '/prosedur/renew-pasport';
const PASSPORT_VERIFIED_ISO = '2026-07-23';
const PASSPORT_VERIFIED_HUMAN = '23 Julai 2026';
// last_verified + 6 months, the day this check stops counting as recent.
const PASSPORT_STALE_FROM_HUMAN = '23 Januari 2027';

const MYKAD = '/prosedur/tukar-alamat-mykad';
const MYKAD_VERIFIED_ISO = '2026-04-17';
const MYKAD_VERIFIED_HUMAN = '17 April 2026';

const VERIFIER = '@nikfarees';
const REPORT_LINK_TEXT = 'Lapor maklumat salah';

test.describe('verification block', () => {
  test('the page says when it was checked and who checked it', async ({ page }) => {
    await page.goto(PASSPORT);

    const line = page.getByTestId('verified-line');
    await expect(line).toBeVisible();
    await expect(line).toContainText(PASSPORT_VERIFIED_HUMAN);
    await expect(line).toContainText(VERIFIER);

    // The machine-readable date is what the browser recomputes staleness from.
    await expect(page.getByTestId('verified-date')).toHaveAttribute(
      'datetime',
      PASSPORT_VERIFIED_ISO,
    );
  });

  test('the report link opens a prefilled issue naming the file, the id and the date', async ({
    page,
  }) => {
    await page.goto(PASSPORT);

    const link = page.getByTestId('report-link');
    await expect(link).toBeVisible();
    await expect(link).toHaveText(REPORT_LINK_TEXT);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    const href = await link.getAttribute('href');
    const url = new URL(href ?? '');
    expect(url.origin).toBe('https://github.com');
    expect(url.pathname).toBe('/NikFarees/urus-my/issues/new');

    const body = url.searchParams.get('body') ?? '';
    expect(body).toContain('src/content/procedures/renew-pasport.md');
    expect(body).toContain('renew-pasport');
    expect(body).toContain(PASSPORT_VERIFIED_ISO);
  });

  test('each procedure reports against its own file and its own check date', async ({ page }) => {
    await page.goto(MYKAD);

    const href = (await page.getByTestId('report-link').getAttribute('href')) ?? '';
    const body = new URL(href).searchParams.get('body') ?? '';
    expect(body).toContain('src/content/procedures/tukar-alamat-mykad.md');
    expect(body).toContain('tukar-alamat-mykad');
    expect(body).toContain(MYKAD_VERIFIED_ISO);
    expect(body).not.toContain(PASSPORT_VERIFIED_ISO);
  });

  test('a procedure whose values came from archived captures says so', async ({ page }) => {
    await page.goto(MYKAD);

    await expect(page.getByTestId('verified-line')).toContainText(MYKAD_VERIFIED_HUMAN);

    const note = page.getByTestId('source-note');
    await expect(note).toBeVisible();
    await expect(note).toContainText('Internet Archive');
    await expect(note).toContainText('jpn.gov.my');
  });

  test('a procedure with nothing to disclose renders no source note at all', async ({ page }) => {
    await page.goto(PASSPORT);
    await expect(page.getByTestId('verification')).toBeVisible();
    await expect(page.getByTestId('source-note')).toHaveCount(0);
  });
});

test.describe('staleness', () => {
  test('a recently checked page shows no stale warning', async ({ page }) => {
    // Pin the reader's clock inside the freshness window so the browser cannot
    // escalate. The build clock is pinned so this page is fresh at build (see
    // playwright.config), so with a fresh reader clock too the warning must stay
    // quiet, whatever the real calendar date is.
    await page.clock.install({ time: new Date(`${PASSPORT_VERIFIED_ISO}T00:00:00Z`) });
    await page.goto(PASSPORT);
    // The warning is in the markup, ready for the browser to unhide, but quiet.
    await expect(page.getByTestId('stale-warning')).toHaveCount(1);
    await expect(page.getByTestId('stale-warning')).toBeHidden();
    await expect(page.getByTestId('future-warning')).toHaveCount(0);
  });

  test('the same page warns once the reader opens it more than six months later', async ({
    page,
  }) => {
    // The page is built once and served for as long as nobody rebuilds it, so
    // the only clock that can be trusted about "is this still recent" is the
    // reader's. Move it past the six month window and the warning must appear
    // without the page being rebuilt.
    await page.clock.install({ time: new Date(`${PASSPORT_VERIFIED_ISO}T00:00:00Z`) });
    await page.clock.setFixedTime(new Date('2027-06-01T09:00:00Z'));
    await page.goto(PASSPORT);

    const warning = page.getByTestId('stale-warning');
    await expect(warning).toBeVisible();
    await expect(warning).toContainText('enam bulan');
  });

  test('one day past the window is enough to warn', async ({ page }) => {
    // last_verified 2026-07-23, so 2027-01-23 is exactly six months (quiet) and
    // 2027-01-24 is one day past (loud).
    await page.clock.install({ time: new Date('2027-01-23T09:00:00Z') });
    await page.goto(PASSPORT);
    await expect(page.getByTestId('stale-warning')).toBeHidden();

    await page.clock.setFixedTime(new Date('2027-01-24T09:00:00Z'));
    await page.reload();
    await expect(page.getByTestId('stale-warning')).toBeVisible();
  });

  test('a reader whose clock is set in the past is not shown a quieter page', async ({ page }) => {
    // A wrong clock must never be able to hide a warning the build already knew
    // about, so the browser may only escalate, never de-escalate. This needs a
    // page that is genuinely stale at build time. `tukar-alamat-mykad` is, under
    // the pinned build clock, so its warning is visible in the HTML on load.
    await page.goto(MYKAD);
    await expect(page.getByTestId('stale-warning')).toBeVisible();

    // Now a reader whose clock is set years in the past reloads. By that clock
    // the page looks fresh, but the build already decided it is stale, and the
    // escalate-only guard must leave the visible warning alone.
    await page.clock.install({ time: new Date('2019-01-01T09:00:00Z') });
    await page.reload();
    await expect(page.getByTestId('stale-warning')).toBeVisible();
    await expect(page.getByTestId('verified-line')).toContainText(MYKAD_VERIFIED_HUMAN);
  });
});

test.describe('official references', () => {
  for (const path of [PASSPORT, MYKAD]) {
    test(`every reference on ${path} shows its hostname and opens safely`, async ({ page }) => {
      await page.goto(path);

      const items = page.getByTestId('references').locator('li');
      const count = await items.count();
      expect(count).toBeGreaterThan(0);

      for (let index = 0; index < count; index += 1) {
        const item = items.nth(index);
        const link = item.locator('a');

        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer');

        const href = (await link.getAttribute('href')) ?? '';
        const host = new URL(href).hostname;

        const shown = item.getByTestId('reference-host');
        await expect(shown).toBeVisible();
        await expect(shown).toHaveText(host);
      }
    });
  }

  test('the hostname is visible next to the link text, not only in the href', async ({ page }) => {
    await page.goto(PASSPORT);
    const section = page.getByTestId('references');
    await expect(section).toContainText('www.imi.gov.my');
    await expect(section.locator('li').first()).toContainText(
      'Pasport Malaysia Antarabangsa, Jabatan Imigresen Malaysia',
    );
  });
});

test.describe('verification block without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the check date, the source note and the report link all still render', async ({ page }) => {
    await page.goto(MYKAD);

    await expect(page.getByTestId('verified-line')).toContainText(MYKAD_VERIFIED_HUMAN);
    await expect(page.getByTestId('verified-line')).toContainText(VERIFIER);
    await expect(page.getByTestId('source-note')).toContainText('Internet Archive');

    const href = (await page.getByTestId('report-link').getAttribute('href')) ?? '';
    expect(new URL(href).searchParams.get('body') ?? '').toContain(MYKAD_VERIFIED_ISO);

    // Stale at build under the pinned build clock, so the warning is already
    // visible in the server-rendered HTML. That is the no-JS cue itself: a
    // reader with scripting off sees it with no browser recompute.
    await expect(page.getByTestId('stale-warning')).toBeVisible();

    // References do not depend on script either.
    await expect(page.getByTestId('references').locator('li').first()).toContainText('jpn.gov.my');
  });

  test('a page still fresh at build shows the no-JS expiry cue instead', async ({ page }) => {
    // `renew-pasport` is fresh at build, so its warning is quiet and a no-JS
    // reader would otherwise get no staleness signal at all. The <noscript>
    // fallback gives them the build-time-derivable expiry date to check against.
    await page.goto(PASSPORT);

    await expect(page.getByTestId('stale-warning')).toBeHidden();

    const fallback = page.getByTestId('stale-fallback');
    await expect(fallback).toBeVisible();
    await expect(fallback).toContainText(PASSPORT_STALE_FROM_HUMAN);
  });
});

test.describe('no-JS expiry cue is only for no-JS readers', () => {
  test('a reader with JavaScript never sees the static expiry line', async ({ page }) => {
    // The cue lives in <noscript>, so it must not exist in the DOM a scripting
    // reader sees: the visible-when-fresh behaviour is unchanged for them.
    await page.goto(PASSPORT);
    await expect(page.getByTestId('stale-fallback')).toHaveCount(0);
  });
});
