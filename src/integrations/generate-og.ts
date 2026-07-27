import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import sharp from 'sharp';
import { readMarkdownDir } from '../lib/validate-content';
import { procedureEnSchema, procedureSchema } from '../lib/schema';
import { DOCUMENTS_HEADING_EN, DOCUMENTS_HEADING_MS } from '../lib/procedure-body';

/**
 * Generates one Open Graph image per procedure per language at build time.
 *
 * The image is the WhatsApp and Telegram link preview that carries the site's
 * value into a group chat, so it has to say, legibly, what the procedure is,
 * who runs it, and the first things you bring. It is built as an SVG and
 * rasterized to PNG with sharp, which is already in the dependency tree via
 * Astro's image pipeline. Nothing here touches the network: the text and layout
 * are drawn from local content and the fonts come from the build machine, so
 * the build stays fully offline and reproducible.
 *
 * Output: `dist/og/<id>-ms.png` and `dist/og/<id>-en.png`. `BaseLayout` points
 * each procedure page's `og:image` at the matching file.
 */

const WIDTH = 1200;
const HEIGHT = 630;
const PAD = 72;

/** Colours lifted from the site's light theme, so the preview reads as the site. */
const BG = '#fbfaf7';
const ACCENT = '#0d5c46';
const INK = '#16181c';
const MUTED = '#54585f';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Greedily wrap text into at most `maxLines` lines of about `maxChars`
 * characters, appending an ellipsis if it overflows. Character based rather
 * than metric based on purpose: it needs no font metrics and stays deterministic
 * across build machines, and the line budget is generous enough that the
 * approximation never clips a real title.
 */
function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? line + ' ' + word : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = candidate;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);

  if (lines.length === maxLines) {
    // If anything is left over, mark the last line as truncated.
    const consumed = lines.join(' ').length;
    if (consumed < text.trim().length) {
      const last = lines[maxLines - 1]!;
      lines[maxLines - 1] = last.replace(/\s*\S*$/, '') + ' …';
    }
  }
  return lines;
}

/** One document item on a single line, truncated with an ellipsis if too long. */
function truncate(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > maxChars ? clean.slice(0, maxChars - 1).trimEnd() + '…' : clean;
}

interface OgContent {
  wordmark: string;
  agency: string;
  title: string;
  docLabel: string;
  items: string[];
}

function buildSvg(content: OgContent): string {
  const parts: string[] = [];
  parts.push(
    `<rect width="${WIDTH}" height="${HEIGHT}" fill="${BG}"/>`,
    `<rect width="18" height="${HEIGHT}" fill="${ACCENT}"/>`,
  );

  // Wordmark and agency, top of the card.
  parts.push(
    `<text x="${PAD}" y="118" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="700" fill="${ACCENT}">urus.my</text>`,
    `<text x="${PAD}" y="164" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="${MUTED}">${escapeXml(content.agency)}</text>`,
  );

  // Title, up to three lines.
  const titleLines = wrap(content.title, 26, 3);
  let y = 260;
  for (const line of titleLines) {
    parts.push(
      `<text x="${PAD}" y="${y}" font-family="Helvetica, Arial, sans-serif" font-size="58" font-weight="700" fill="${INK}">${escapeXml(line)}</text>`,
    );
    y += 70;
  }

  // The checklist label and the first few items, drawn with an empty square in
  // front of each so the preview reads as the checklist it opens onto.
  y += 26;
  parts.push(
    `<text x="${PAD}" y="${y}" font-family="Helvetica, Arial, sans-serif" font-size="26" font-weight="700" fill="${MUTED}" letter-spacing="1">${escapeXml(content.docLabel.toUpperCase())}</text>`,
  );
  y += 52;
  for (const item of content.items) {
    parts.push(
      `<rect x="${PAD}" y="${y - 26}" width="30" height="30" fill="none" stroke="${INK}" stroke-width="3"/>`,
      `<text x="${PAD + 48}" y="${y}" font-family="Helvetica, Arial, sans-serif" font-size="32" fill="${INK}">${escapeXml(truncate(item, 42))}</text>`,
    );
    y += 54;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${parts.join('')}</svg>`;
}

export function generateOgImages(): AstroIntegration {
  return {
    name: 'generate-og',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const ogDir = path.join(outDir, 'og');
        fs.mkdirSync(ogDir, { recursive: true });

        const root = process.cwd();
        const msEntries = readMarkdownDir(path.join(root, 'src/content/procedures'));
        const enEntries = readMarkdownDir(path.join(root, 'src/content/procedures-en'));
        const enById = new Map(enEntries.map((entry) => [entry.id, entry]));

        let count = 0;
        for (const entry of msEntries) {
          const ms = procedureSchema.parse(entry.data);
          const enParsed = procedureEnSchema.parse(enById.get(entry.id)!.data);
          const enFirst = enParsed.variants[0]!;
          const msFirst = ms.variants[0]!;

          const svgMs = buildSvg({
            wordmark: 'urus.my',
            agency: `${ms.agency_short} · ${ms.agency}`,
            title: ms.title_ms,
            docLabel: DOCUMENTS_HEADING_MS,
            items: msFirst.documents.slice(0, 3),
          });
          const svgEn = buildSvg({
            wordmark: 'urus.my',
            agency: `${ms.agency_short} · ${ms.agency}`,
            title: ms.title_en,
            docLabel: DOCUMENTS_HEADING_EN,
            items: enFirst.documents.slice(0, 3),
          });

          await sharp(Buffer.from(svgMs))
            .png()
            .toFile(path.join(ogDir, `${ms.id}-ms.png`));
          await sharp(Buffer.from(svgEn))
            .png()
            .toFile(path.join(ogDir, `${ms.id}-en.png`));
          count += 2;
        }

        logger.info(`Generated ${count} Open Graph images.`);
      },
    },
  };
}
