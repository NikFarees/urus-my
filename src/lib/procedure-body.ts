/**
 * Splitting a procedure body into its H2 sections, and pulling the bullets out
 * of the `Dokumen kena bawa` section so they can be rendered as a checklist
 * rather than a plain list.
 *
 * This is plain string handling with no Astro or Markdown-renderer imports, so
 * `node:test` can exercise it directly (same reason `src/lib/schema.ts` avoids
 * `astro:content`).
 */

/** The H2 whose bullets become the tickable checklist. */
export const DOCUMENTS_HEADING_MS = 'Dokumen kena bawa';

/** The H2 whose bullets become the tickable checklist, in the English collection. */
export const DOCUMENTS_HEADING_EN = 'Documents to bring';

export interface ProcedureSection {
  /** Heading text without the leading `## `, or `null` for content before the first H2. */
  heading: string | null;
  /** URL-safe anchor id derived from the heading; empty string for the preamble. */
  slug: string;
  /** Section body markdown, excluding the H2 line itself. */
  markdown: string;
}

const H2_RE = /^##\s+(.+?)\s*$/;
const FENCE_RE = /^\s*(```|~~~)/;
const BULLET_RE = /^[-*]\s+(.*)$/;

/**
 * Lowercase, strip anything that is not a letter, digit or space, then join
 * words with hyphens. Deliberately simple: the five headings are fixed by the
 * content validator, so this never has to cope with punctuation-heavy titles.
 */
export function slugify(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Split a Markdown body at every top-level `## ` heading, preserving file
 * order. `## ` lines inside a fenced code block do not start a section.
 *
 * Any non-blank content before the first H2 is returned as a leading section
 * with a `null` heading, so a body can never lose text by being rendered
 * section by section.
 */
export function splitSections(body: string): ProcedureSection[] {
  const sections: ProcedureSection[] = [];
  let heading: string | null = null;
  let buffer: string[] = [];
  let inFence = false;

  const flush = (): void => {
    const markdown = buffer.join('\n').trim();
    if (heading === null && markdown === '') return;
    sections.push({ heading, slug: heading === null ? '' : slugify(heading), markdown });
  };

  for (const line of body.split('\n')) {
    if (FENCE_RE.test(line)) {
      inFence = !inFence;
      buffer.push(line);
      continue;
    }
    const match = inFence ? null : H2_RE.exec(line);
    if (match) {
      flush();
      heading = match[1] ?? '';
      buffer = [];
      continue;
    }
    buffer.push(line);
  }
  flush();

  return sections;
}

/** Find a section by exact heading text. */
export function findSection(
  sections: ProcedureSection[],
  heading: string,
): ProcedureSection | undefined {
  return sections.find((section) => section.heading === heading);
}

/**
 * Pull the top-level bullets out of a section as plain text, one string per
 * item. A line indented under a bullet is folded into that bullet, so an item
 * wrapped across two lines stays one checklist entry. Scanning stops at the
 * first block that is neither blank nor part of the list, so a paragraph after
 * the list cannot pull unrelated bullets in.
 */
export function extractListItems(markdown: string): string[] {
  const items: string[] = [];
  let current: string | null = null;

  for (const raw of markdown.split('\n')) {
    const line = raw.trimEnd();

    const bullet = BULLET_RE.exec(line);
    if (bullet) {
      if (current !== null) items.push(current);
      current = (bullet[1] ?? '').trim();
      continue;
    }

    if (line.trim() === '') continue;

    if (current !== null && /^\s+\S/.test(line)) {
      current = `${current} ${line.trim()}`;
      continue;
    }

    // A non-blank, non-list, non-continuation line: the list is over if one had
    // started, and is still ahead of us if one had not.
    if (current !== null) {
      items.push(current);
      current = null;
      break;
    }
  }

  if (current !== null) items.push(current);
  return items;
}
