import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  FRESHNESS_TEXT,
  REPORT_REPO,
  STALE_AFTER_MONTHS,
  addMonthsUtc,
  formatVerifiedDate,
  freshnessOf,
  procedureFilePath,
  reportIssueUrl,
} from '../../src/lib/freshness';

/**
 * `last_verified` arrives from frontmatter as `z.coerce.date()`, i.e.
 * `new Date('2026-04-17')`, which is midnight UTC. Every helper here therefore
 * works in UTC, and these tests build their dates the same way.
 */
function day(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

test('the threshold is a single named constant of six months', () => {
  assert.equal(STALE_AFTER_MONTHS, 6);
});

test('exactly six months old is not stale', () => {
  assert.equal(freshnessOf(day('2026-01-17'), day('2026-07-17')), 'fresh');
});

test('one day past six months is stale', () => {
  assert.equal(freshnessOf(day('2026-01-17'), day('2026-07-18')), 'stale');
});

test('one day short of six months is not stale', () => {
  assert.equal(freshnessOf(day('2026-01-17'), day('2026-07-16')), 'fresh');
});

test('the six month boundary is judged by day, not by hour', () => {
  // Late on the boundary day is still the boundary day, so still not stale.
  const lateOnBoundaryDay = new Date('2026-07-17T23:59:59.000Z');
  assert.equal(freshnessOf(day('2026-01-17'), lateOnBoundaryDay), 'fresh');
});

test('a same day check is fresh', () => {
  assert.equal(freshnessOf(day('2026-07-23'), day('2026-07-23')), 'fresh');
});

test('a last_verified date in the future is reported as a content error, not as fresh', () => {
  assert.equal(freshnessOf(day('2027-01-01'), day('2026-07-23')), 'future');
});

test('a future date one day ahead is already a content error', () => {
  assert.equal(freshnessOf(day('2026-07-24'), day('2026-07-23')), 'future');
});

test('adding six months to a month end clamps instead of overflowing into the next month', () => {
  // 31 August plus six months would be 31 February, which does not exist.
  assert.equal(addMonthsUtc(day('2026-08-31'), 6).toISOString(), '2027-02-28T00:00:00.000Z');
});

test('the clamped boundary still holds: month end plus six months is not stale', () => {
  assert.equal(freshnessOf(day('2026-08-31'), day('2027-02-28')), 'fresh');
  assert.equal(freshnessOf(day('2026-08-31'), day('2027-03-01')), 'stale');
});

test('a leap day is handled without slipping a month', () => {
  assert.equal(addMonthsUtc(day('2028-02-29'), 6).toISOString(), '2028-08-29T00:00:00.000Z');
});

test('freshnessOf does not read the clock: the same pair always gives the same answer', () => {
  const verified = day('2026-01-17');
  assert.equal(freshnessOf(verified, day('2030-01-01')), 'stale');
  assert.equal(freshnessOf(verified, day('2026-02-01')), 'fresh');
});

test('formatVerifiedDate renders a Malay date a reader can say out loud', () => {
  assert.equal(formatVerifiedDate(day('2026-04-17'), 'ms'), '17 April 2026');
  assert.equal(formatVerifiedDate(day('2026-07-23'), 'ms'), '23 Julai 2026');
  assert.equal(formatVerifiedDate(day('2026-03-01'), 'ms'), '1 Mac 2026');
});

test('formatVerifiedDate has an English form ready for the English routes', () => {
  assert.equal(formatVerifiedDate(day('2026-04-17'), 'en'), '17 April 2026');
  assert.equal(formatVerifiedDate(day('2026-03-01'), 'en'), '1 March 2026');
});

test('formatVerifiedDate reads the date in UTC, so a UTC midnight date never slips a day', () => {
  // Would render as 16 April in any timezone west of UTC if local getters were used.
  assert.equal(formatVerifiedDate(new Date('2026-04-17'), 'ms'), '17 April 2026');
});

test('procedureFilePath points at the Malay source file, including nested ids', () => {
  assert.equal(
    procedureFilePath('tukar-alamat-mykad'),
    'src/content/procedures/tukar-alamat-mykad.md',
  );
  assert.equal(procedureFilePath('subdir/contoh'), 'src/content/procedures/subdir/contoh.md');
});

test('reportIssueUrl opens a new issue against the right repository', () => {
  const url = new URL(
    reportIssueUrl({
      procedureId: 'tukar-alamat-mykad',
      filePath: 'src/content/procedures/tukar-alamat-mykad.md',
      lastVerified: day('2026-04-17'),
      lang: 'ms',
    }),
  );
  assert.equal(url.origin, 'https://github.com');
  assert.equal(url.pathname, `/${REPORT_REPO}/issues/new`);
  assert.equal(REPORT_REPO, 'NikFarees/urus-my');
});

test('the prefilled body names the file, the id and the last_verified date', () => {
  const url = new URL(
    reportIssueUrl({
      procedureId: 'tukar-alamat-mykad',
      filePath: 'src/content/procedures/tukar-alamat-mykad.md',
      lastVerified: day('2026-04-17'),
      lang: 'ms',
    }),
  );
  const body = url.searchParams.get('body') ?? '';
  assert.match(body, /src\/content\/procedures\/tukar-alamat-mykad\.md/);
  assert.match(body, /tukar-alamat-mykad/);
  assert.match(body, /2026-04-17/);

  const title = url.searchParams.get('title') ?? '';
  assert.match(title, /tukar-alamat-mykad/);
});

test('the prefilled body is escaped, not concatenated raw into the query string', () => {
  const raw = reportIssueUrl({
    procedureId: 'tukar-alamat-mykad',
    filePath: 'src/content/procedures/tukar-alamat-mykad.md',
    lastVerified: day('2026-04-17'),
    lang: 'ms',
  });
  // No literal newlines or spaces survive into the URL.
  assert.doesNotMatch(raw, /\n/);
  assert.doesNotMatch(raw, / /);
});

test('every freshness string exists in both languages, so the English routes need no new plumbing', () => {
  for (const lang of ['ms', 'en'] as const) {
    const text = FRESHNESS_TEXT[lang];
    assert.ok(text.checkedPrefix.length > 0);
    assert.ok(text.checkedBy.length > 0);
    assert.ok(text.staleWarning.length > 0);
    assert.ok(text.futureWarning.length > 0);
    assert.ok(text.sourceNoteLabel.length > 0);
    assert.ok(text.reportLink.length > 0);
    assert.equal(text.months.length, 12);
  }
});

test('the Malay report link uses the exact wording the brief names', () => {
  assert.equal(FRESHNESS_TEXT.ms.reportLink, 'Lapor maklumat salah');
});
