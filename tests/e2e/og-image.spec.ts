import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Every procedure, in each language, gets its own Open Graph image generated at
 * build time, and its page must point `og:image` at that file. The image is the
 * WhatsApp link preview that carries the site into a group chat, so a missing
 * file or a wrong tag is a silently broken share.
 *
 * The procedure ids are read from the content directory rather than hard coded,
 * so a procedure added later is covered without editing this test.
 */

const distDir = path.join(process.cwd(), 'dist');
const proceduresDir = path.join(process.cwd(), 'src/content/procedures');

const ids = fs
  .readdirSync(proceduresDir)
  .filter((name) => name.endsWith('.md'))
  .map((name) => name.slice(0, -'.md'.length))
  .sort();

const routes: { id: string; lang: 'ms' | 'en'; urlPath: string }[] = ids.flatMap((id) => [
  { id, lang: 'ms' as const, urlPath: `/prosedur/${id}/` },
  { id, lang: 'en' as const, urlPath: `/en/procedure/${id}/` },
]);

test.describe('open graph images', () => {
  for (const { id, lang, urlPath } of routes) {
    test(`${id} (${lang}): image exists in dist and og:image points at it`, async ({ page }) => {
      const rel = `/og/${id}-${lang}.png`;
      const file = path.join(distDir, 'og', `${id}-${lang}.png`);

      // The file exists and is a non-trivial PNG (magic bytes + real size).
      expect(fs.existsSync(file)).toBe(true);
      const bytes = fs.readFileSync(file);
      expect(bytes.length).toBeGreaterThan(1000);
      expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');

      // The page's og:image points at that file, as an absolute URL.
      await page.goto(urlPath);
      const content = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(content).not.toBeNull();
      expect(content!).toContain(rel);
      expect(content!).toMatch(/^https?:\/\//);

      // And the referenced image is actually served.
      const served = await page.request.get(rel);
      expect(served.status()).toBe(200);
      expect(served.headers()['content-type'] ?? '').toContain('image/png');
    });
  }
});
