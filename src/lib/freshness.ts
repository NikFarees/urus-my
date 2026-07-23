/**
 * Freshness of a procedure page, and the path a reader takes to correct it.
 *
 * The premise of the site is that a reader can tell how well verified a page
 * is. That only works if staleness is loud rather than silent, so every
 * decision here is deliberately date-in, answer-out: nothing reads the clock,
 * the caller supplies the comparison date. That is what lets the same function
 * run at build time (where "now" is build time) and in the browser (where "now"
 * is the moment the page is actually read) without two implementations that can
 * drift apart.
 *
 * Plain TypeScript with no Astro imports, so `node:test` can exercise it
 * directly, same reason as `src/lib/schema.ts`.
 */

/** Site languages, mirroring `BaseLayout`'s `SiteLang`. */
export type Lang = 'ms' | 'en';

/**
 * How long a check stays good for. Named once here, because the number appears
 * in the calculation, in the warning copy and in the report, and a page that
 * warns after six months while saying "enam bulan" only by coincidence is a bug
 * waiting to happen.
 */
export const STALE_AFTER_MONTHS = 6;

/** GitHub repository corrections are filed against. */
export const REPORT_REPO = 'NikFarees/urus-my';

/** Directory the Malay source of truth lives in, relative to the project root. */
export const PROCEDURES_DIR = 'src/content/procedures';

/**
 * - `fresh`: checked within the window.
 * - `stale`: checked longer ago than the window allows.
 * - `future`: the check date has not happened yet, which is a content error and
 *   must not be presented to a reader as an especially good check.
 */
export type Freshness = 'fresh' | 'stale' | 'future';

/** Strip a date to its UTC calendar day. */
function utcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0),
  );
}

/**
 * Add whole months in UTC, clamping to the last day of the target month.
 *
 * Without the clamp, 31 August plus six months would land on 31 February, which
 * `Date` silently rolls forward to 3 March, and the page would then stay quiet
 * for two days longer than the constant says it should.
 */
export function addMonthsUtc(date: Date, months: number): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const dayOfMonth = date.getUTCDate();

  // Day 0 of the month after the target is the last day of the target month.
  const daysInTargetMonth = new Date(Date.UTC(year, month + months + 1, 0)).getUTCDate();

  return new Date(Date.UTC(year, month + months, Math.min(dayOfMonth, daysInTargetMonth)));
}

/**
 * Judge a `last_verified` date against a comparison date.
 *
 * Compared by calendar day, not by instant: the boundary the brief names is
 * "exactly six months old is not stale, one day past is stale", and comparing
 * instants would make a page go stale at midday on the boundary day.
 */
export function freshnessOf(lastVerified: Date, now: Date): Freshness {
  const verified = utcDay(lastVerified);
  const today = utcDay(now);

  if (verified.getTime() > today.getTime()) return 'future';

  const limit = addMonthsUtc(verified, STALE_AFTER_MONTHS);
  return today.getTime() > limit.getTime() ? 'stale' : 'fresh';
}

const MONTHS_MS = [
  'Januari',
  'Februari',
  'Mac',
  'April',
  'Mei',
  'Jun',
  'Julai',
  'Ogos',
  'September',
  'Oktober',
  'November',
  'Disember',
] as const;

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/**
 * Every string this feature puts on screen, per language.
 *
 * Kept as a table rather than inline in the template so the English routes only
 * have to pass a different `lang`, with no markup to restructure. Month names
 * live here too, so the date never depends on the build machine's ICU data.
 */
export const FRESHNESS_TEXT = {
  ms: {
    checkedPrefix: 'Disemak pada',
    checkedBy: 'oleh',
    staleWarning:
      'Maklumat ini dah lebih enam bulan tak disemak, jadi ada kemungkinan ia dah berubah. Sila sahkan di pautan rasmi sebelum anda pergi ke kaunter atau membuat bayaran.',
    futureWarning:
      'Tarikh semakan halaman ini jatuh pada masa hadapan, jadi ia satu silap pada kandungan. Jangan anggap halaman ini baru disemak. Sila sahkan di pautan rasmi.',
    sourceNoteLabel: 'Nota sumber',
    reportLink: 'Lapor maklumat salah',
    sectionLabel: 'Semakan dan pembetulan',
    issueTitlePrefix: 'Maklumat salah: ',
    bodyFile: 'Fail',
    bodyId: 'Id prosedur',
    bodyVerified: 'Tarikh semakan terakhir',
    bodyWhatIsWrong: 'Apa yang salah:',
    bodySource: 'Pautan rasmi yang menunjukkan maklumat betul:',
    months: MONTHS_MS,
  },
  en: {
    checkedPrefix: 'Checked on',
    checkedBy: 'by',
    staleWarning:
      'This page has not been checked for more than six months, so it may be out of date. Confirm at the official link before you go to a counter or make a payment.',
    futureWarning:
      'The check date on this page is in the future, which is a content error. Do not read it as a recent check. Confirm at the official link.',
    sourceNoteLabel: 'Source note',
    reportLink: 'Report wrong information',
    sectionLabel: 'Verification and corrections',
    issueTitlePrefix: 'Wrong information: ',
    bodyFile: 'File',
    bodyId: 'Procedure id',
    bodyVerified: 'Last verified',
    bodyWhatIsWrong: 'What is wrong:',
    bodySource: 'Official link showing the correct information:',
    months: MONTHS_EN,
  },
} as const;

/** A date a reader can say out loud, read in UTC so it never slips a day. */
export function formatVerifiedDate(date: Date, lang: Lang): string {
  const months = FRESHNESS_TEXT[lang].months;
  const month = months[date.getUTCMonth()] ?? '';
  return `${date.getUTCDate()} ${month} ${date.getUTCFullYear()}`;
}

/** `YYYY-MM-DD`, the form the frontmatter itself carries. */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Path of the Malay source file for a content entry id.
 *
 * Derived from the id rather than read off the Astro entry, because the glob
 * loader's id is already the path under the collection directory (including any
 * subdirectory) with the extension stripped, and deriving it keeps this
 * testable outside Astro.
 */
export function procedureFilePath(entryId: string): string {
  return `${PROCEDURES_DIR}/${entryId}.md`;
}

export interface ReportIssueInput {
  procedureId: string;
  /** Project-relative path of the Malay source file. */
  filePath: string;
  lastVerified: Date;
  lang: Lang;
}

/**
 * A prefilled "new issue" URL.
 *
 * The body carries the file path, the procedure id and the current
 * `last_verified` date, so somebody who spotted a wrong fee at a counter does
 * not have to go and find any of that before they can tell us.
 */
export function reportIssueUrl({
  procedureId,
  filePath,
  lastVerified,
  lang,
}: ReportIssueInput): string {
  const text = FRESHNESS_TEXT[lang];
  const body = [
    `${text.bodyFile}: ${filePath}`,
    `${text.bodyId}: ${procedureId}`,
    `${text.bodyVerified}: ${toIsoDate(lastVerified)}`,
    '',
    text.bodyWhatIsWrong,
    '',
    text.bodySource,
    '',
  ].join('\n');

  const params = new URLSearchParams({
    title: `${text.issueTitlePrefix}${procedureId}`,
    body,
  });

  return `https://github.com/${REPORT_REPO}/issues/new?${params.toString()}`;
}
