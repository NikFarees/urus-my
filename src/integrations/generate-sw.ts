import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

/**
 * Emits the hand-written service worker to the site root at the end of every
 * build. The worker source lives in `src/sw/service-worker.js`; this step only
 * stamps it with a per-build version and the shell precache list, then writes
 * it to `dist/sw.js` so it is served from the site's own origin at scope `/`,
 * covering both the Malay tree at the root and the English tree under `/en/`.
 *
 * The version is a per-build value, so every deploy produces a new cache name.
 * The worker deletes any cache that is not the current build's on activate, so
 * a reader is moved off stale HTML the moment a new worker takes over rather
 * than being pinned to a page from an earlier build.
 */

/** Recursively collect files under a directory whose name ends with `ext`. */
function collectByExt(dir: string, ext: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectByExt(full, ext);
    return entry.isFile() && entry.name.endsWith(ext) ? [full] : [];
  });
}

export function generateServiceWorker(): AstroIntegration {
  return {
    name: 'generate-sw',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const source = fs.readFileSync(
          fileURLToPath(new URL('../sw/service-worker.js', import.meta.url)),
          'utf-8',
        );

        /*
         * The shell: both homepages, plus every emitted stylesheet so the
         * server-rendered directory opens styled and usable offline even on a
         * device that only ever reached the homepage. Everything else (each
         * procedure page's HTML, the hashed JS, images, Pagefind) is cached on
         * visit by the worker's runtime rule, not precached here.
         */
        const cssFiles = collectByExt(outDir, '.css').map(
          (file) => '/' + path.relative(outDir, file).split(path.sep).join('/'),
        );
        const precache = ['/', '/en/', ...cssFiles];

        const version = process.env.URUS_BUILD_NOW
          ? new Date(process.env.URUS_BUILD_NOW).getTime().toString()
          : Date.now().toString();

        const worker = source
          .replace('__VERSION__', version)
          .replace('__PRECACHE__', JSON.stringify(precache));

        fs.writeFileSync(path.join(outDir, 'sw.js'), worker, 'utf-8');
        logger.info(`Service worker written (version ${version}, ${precache.length} shell urls).`);
      },
    },
  };
}
