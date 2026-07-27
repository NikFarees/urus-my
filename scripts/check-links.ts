/**
 * Link checker for the government citations in the content.
 *
 * It reads every procedure (Malay and English), collects every `official_url`
 * from the frontmatter variants and every URL under the references section
 * (`Rujukan rasmi` / `Official references`), deduplicates them, and fetches
 * each one. A citation that is genuinely gone (HTTP 404 or 410) fails the run,
 * because a dead government source is worse than none. Anything that is merely
 * slow, blocked, or flaky does not fail the run — see `classify` below for why.
 *
 * This is CI/build tooling, not runtime code: it runs on a schedule (see
 * `.github/workflows/link-check.yml`), never in the browser, and uses only
 * Node's built-in `fetch`. It reuses the same content-parsing helpers the build
 * validator uses, so it sees exactly the URLs the site ships.
 *
 * Run: `npm run check-links`
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readMarkdownDir } from '../src/lib/validate-content';
import {
  REFERENCES_HEADING_EN,
  REFERENCES_HEADING_MS,
  findSection,
  splitSections,
} from '../src/lib/procedure-body';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

/** Government hosts are slow; a normal URL gets 15s, the Internet Archive gets more. */
const TIMEOUT_MS = 15_000;
const ARCHIVE_TIMEOUT_MS = 45_000;

/** One retry means two attempts before a URL is given up on. */
const RETRIES = 1;

/**
 * A browser-ish User-Agent. Several Malaysian government hosts refuse or 403 a
 * bare Node fetch during automated checks; presenting a normal UA cuts the false
 * positives without changing what is actually being verified.
 */
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/126.0 Safari/537.36 urus.my-linkcheck';

type Verdict = 'ok' | 'dead' | 'blocked' | 'unreachable';

interface Result {
  url: string;
  verdict: Verdict;
  detail: string;
  /** Where the URL was found, for a legible report. */
  sources: string[];
}

const REFERENCE_URL_RE = /\]\((https?:\/\/[^)\s]+)\)/g;

function isArchive(url: string): boolean {
  try {
    return /(^|\.)web\.archive\.org$/.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

/**
 * Turn an HTTP status into a verdict. `fetch` follows redirects, so a success
 * lands in 2xx and a permanent move resolves before we see it.
 *
 * Only 404 and 410 are treated as dead: those are the server telling us the
 * page is gone, which is exactly the citation rot this check exists to catch.
 * 401/403/405/429 and every 5xx are treated as `blocked` (a warning, not a
 * failure): a government host throttling or refusing an automated client, or
 * having a bad day, is not evidence the citation is dead, and failing the build
 * on it would make the check cry wolf until people stopped reading it.
 */
function classify(status: number): { verdict: Verdict; detail: string } {
  if (status >= 200 && status < 400) return { verdict: 'ok', detail: `HTTP ${status}` };
  if (status === 404 || status === 410) return { verdict: 'dead', detail: `HTTP ${status}` };
  return { verdict: 'blocked', detail: `HTTP ${status}` };
}

async function fetchOnce(
  url: string,
  timeoutMs: number,
): Promise<{ verdict: Verdict; detail: string }> {
  const res = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'user-agent': USER_AGENT,
      accept: 'text/html,application/xhtml+xml,application/pdf,*/*',
      'accept-language': 'en,ms;q=0.8',
    },
  });
  return classify(res.status);
}

async function checkUrl(url: string): Promise<{ verdict: Verdict; detail: string }> {
  const timeoutMs = isArchive(url) ? ARCHIVE_TIMEOUT_MS : TIMEOUT_MS;
  let lastDetail = '';
  for (let attempt = 0; attempt <= RETRIES; attempt += 1) {
    try {
      return await fetchOnce(url, timeoutMs);
    } catch (err) {
      // A timeout, refused connection, DNS failure or TLS error is a transport
      // problem, not a 404. Treated as `unreachable` (a warning), never as dead:
      // "the site did not answer me" is not "the page is gone", and the whole
      // point of this check is to distinguish the two.
      const name = err instanceof Error ? err.name : 'Error';
      const msg = err instanceof Error ? err.message : String(err);
      // Node wraps transport failures as a generic `TypeError: fetch failed`;
      // the real reason (ECONNREFUSED, ENOTFOUND, a TLS error) is on `.cause`.
      const cause =
        err instanceof Error && err.cause instanceof Error
          ? ` (${err.cause.message})`
          : err instanceof Error && err.cause
            ? ` (${String((err.cause as { code?: unknown }).code ?? err.cause)})`
            : '';
      lastDetail =
        name === 'TimeoutError' ? `timed out after ${timeoutMs}ms` : `${name}: ${msg}${cause}`;
    }
  }
  return { verdict: 'unreachable', detail: lastDetail };
}

/** Collect every URL the content cites, mapped to the files it appears in. */
function collectUrls(): Map<string, Set<string>> {
  const urls = new Map<string, Set<string>>();
  const add = (url: string, source: string): void => {
    const existing = urls.get(url);
    if (existing) existing.add(source);
    else urls.set(url, new Set([source]));
  };

  const dirs: { dir: string; heading: string }[] = [
    { dir: path.join(ROOT, 'src/content/procedures'), heading: REFERENCES_HEADING_MS },
    { dir: path.join(ROOT, 'src/content/procedures-en'), heading: REFERENCES_HEADING_EN },
  ];

  for (const { dir, heading } of dirs) {
    for (const entry of readMarkdownDir(dir)) {
      const rel = path.relative(ROOT, entry.filePath);

      // `official_url` from each variant (Malay source only carries it).
      const variants = (entry.data as { variants?: unknown } | null)?.variants;
      if (Array.isArray(variants)) {
        for (const variant of variants) {
          const officialUrl = (variant as { official_url?: unknown } | null)?.official_url;
          if (typeof officialUrl === 'string' && /^https?:\/\//.test(officialUrl)) {
            add(officialUrl, `${rel} (official_url)`);
          }
        }
      }

      // Every URL under the references heading.
      const section = findSection(splitSections(entry.content), heading);
      if (section) {
        for (const match of section.markdown.matchAll(REFERENCE_URL_RE)) {
          add(match[1]!, `${rel} (${heading})`);
        }
      }
    }
  }

  return urls;
}

async function main(): Promise<void> {
  const urlMap = collectUrls();
  const urls = [...urlMap.keys()].sort();
  console.log(`Checking ${urls.length} unique URLs from the content...\n`);

  const results: Result[] = [];
  for (const url of urls) {
    const { verdict, detail } = await checkUrl(url);
    const sources = [...urlMap.get(url)!].sort();
    results.push({ url, verdict, detail, sources });
    const mark = { ok: 'OK  ', dead: 'DEAD', blocked: 'WARN', unreachable: 'WARN' }[verdict];
    console.log(`[${mark}] ${url}\n        ${detail}`);
  }

  const dead = results.filter((r) => r.verdict === 'dead');
  const warned = results.filter((r) => r.verdict === 'blocked' || r.verdict === 'unreachable');
  const ok = results.filter((r) => r.verdict === 'ok');

  console.log(`\nSummary: ${ok.length} ok, ${warned.length} warned, ${dead.length} dead.`);

  if (warned.length > 0) {
    console.log('\nWarnings (slow, blocked or unreachable — not treated as dead):');
    for (const r of warned) {
      console.log(`  - ${r.url}\n      ${r.detail}\n      cited in: ${r.sources.join(', ')}`);
    }
  }

  if (dead.length > 0) {
    console.log('\nDead citations (HTTP 404/410) — these fail the run:');
    for (const r of dead) {
      console.log(`  - ${r.url}\n      ${r.detail}\n      cited in: ${r.sources.join(', ')}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log('\nNo dead citations. ✓');
}

await main();
