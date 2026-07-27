/*
 * urus.my service worker. Hand written, no Workbox, no PWA framework.
 *
 * Goal: a procedure page read once in good signal opens again in a government
 * queue with no signal at all. It is emitted to the site root at build time by
 * `src/integrations/generate-sw.ts`, which replaces the two placeholders below
 * with a per-build version and the shell precache list scanned from `dist`.
 *
 * Strategy: stale-while-revalidate, with one hard rule layered on top. The
 * whole value of this site is freshness (a fee that changed last month must not
 * be shown as current), so an HTML page cached for longer than seven days is
 * never served from cache without a network revalidation completing first. Only
 * if the network is genuinely unreachable does a page that old fall back to its
 * cached copy, because a seven-day-old answer still beats a blank screen in a
 * queue.
 */

/* Both placeholders are string/JSON-substituted at build time. */
const VERSION = '__VERSION__';
const PRECACHE_URLS = __PRECACHE__;

const SHELL_CACHE = 'urus-shell-' + VERSION;
const PAGE_CACHE = 'urus-pages-' + VERSION;

/* An HTML page older than this is revalidated over the network before it is
 * served, never served blind from cache. */
const MAX_STALE_MS = 7 * 24 * 60 * 60 * 1000;

/* Header stamped onto every cached response so its age can be judged later. */
const STAMP = 'x-urus-cached-at';

/*
 * Install: precache the shell (both homepages and the stylesheet, so the
 * directory opens styled and usable offline even on a device that only ever
 * loaded one page). `skipWaiting` so a freshly deployed worker does not sit
 * behind the old one waiting for every tab to close, which on a freshness-first
 * site would pin a reader to stale HTML.
 */
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await Promise.all(
        PRECACHE_URLS.map(async (url) => {
          try {
            const response = await fetch(url, { cache: 'no-cache' });
            if (response.ok) await cache.put(url, stamp(response));
          } catch {
            /* A precache miss must not fail the install: the page still works
               online, and the runtime cache below fills in on the next visit. */
          }
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

/*
 * Activate: drop every cache that is not this build's, then take control of
 * open pages at once (`clients.claim`). Together with `skipWaiting` this is how
 * a stale worker is replaced without stranding a reader: the next navigation is
 * served by the new worker against the new caches, and the old HTML is gone.
 */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== PAGE_CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

/** Clone a response with a fresh cached-at timestamp header. */
function stamp(response) {
  const headers = new Headers(response.headers);
  headers.set(STAMP, Date.now().toString());
  return new Response(response.clone().body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/** Milliseconds since a cached response was stored, or Infinity if unstamped. */
function ageOf(response) {
  const at = response && response.headers.get(STAMP);
  const parsed = at ? Number(at) : NaN;
  return Number.isFinite(parsed) ? Date.now() - parsed : Infinity;
}

function isHtmlRequest(request) {
  return request.mode === 'navigate' || request.destination === 'document';
}

/*
 * Fetch: only same-origin GET is handled; everything else (POST, cross-origin,
 * range requests) goes straight to the network untouched.
 */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /* The worker file itself is never served from cache. */
  if (url.pathname === '/sw.js') return;

  if (isHtmlRequest(request)) {
    event.respondWith(handleHtml(request));
  } else {
    event.respondWith(handleAsset(request));
  }
});

/*
 * HTML: stale-while-revalidate under the seven-day rule.
 *  - fresh cache (<= 7 days): serve it now, revalidate in the background.
 *  - stale cache (> 7 days): await the network, cache and serve the fresh copy;
 *    fall back to the stale copy only if the network is unreachable.
 *  - no cache: network, cached on success.
 */
async function handleHtml(request) {
  const cache = await caches.open(PAGE_CACHE);
  // Read across every cache (the shell precache lives in a separate one); write
  // only to the runtime page cache.
  const cached = await caches.match(request);
  const revalidate = fetchAndStore(cache, request);

  if (cached && ageOf(cached) <= MAX_STALE_MS) {
    revalidate.catch(() => {});
    return cached;
  }

  try {
    const fresh = await revalidate;
    if (fresh) return fresh;
  } catch {
    /* offline */
  }
  if (cached) return cached;
  throw new Error('urus.my offline and page not cached');
}

/*
 * Assets (CSS, JS, images, the Pagefind runtime and fragments): plain
 * stale-while-revalidate. These are content-hashed and immutable, so age does
 * not matter and a cached hit is served immediately while it refreshes in the
 * background. Pagefind is not precached and not promised offline; whatever it
 * fetched while online is cached opportunistically here, and the homepage
 * directory is the offline fallback when a search cannot reach the index.
 */
async function handleAsset(request) {
  const cache = await caches.open(PAGE_CACHE);
  const cached = await caches.match(request);
  const revalidate = fetchAndStore(cache, request);

  if (cached) {
    revalidate.catch(() => {});
    return cached;
  }
  return revalidate;
}

/** Fetch, store a stamped copy on success, and return the network response. */
async function fetchAndStore(cache, request) {
  const response = await fetch(request);
  if (response && response.ok && response.type === 'basic') {
    await cache.put(request, stamp(response));
  }
  return response;
}
