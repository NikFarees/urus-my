/**
 * Splitting a procedure body into its H2 sections, so the page can render them
 * one at a time and slot the per-variant checklist in between two of them.
 *
 * This is plain string handling with no Astro or Markdown-renderer imports, so
 * `node:test` can exercise it directly (same reason `src/lib/schema.ts` avoids
 * `astro:content`).
 */

/** Site languages, mirroring `BaseLayout`'s `SiteLang` and `freshness.ts`'s `Lang`. */
export type BodyLang = 'ms' | 'en';

/**
 * Heading text for the checklist section. The page renders this heading itself
 * from each variant's `documents`, so it must not appear in a body: the content
 * validator rejects a body that carries it.
 */
export const DOCUMENTS_HEADING_MS = 'Dokumen kena bawa';
export const DOCUMENTS_HEADING_EN = 'Documents to bring';

/** The H2 the checklist is slotted in after, so eligibility still reads first. */
export const ELIGIBILITY_HEADING_MS = 'Siapa layak';
export const ELIGIBILITY_HEADING_EN = 'Who is eligible';

/**
 * Heading of the section the page renders as a hostname-bearing link list
 * rather than as plain Markdown. Named per language so the English routes can
 * pick theirs without a second code path.
 */
export const REFERENCES_HEADING_MS = 'Rujukan rasmi';
export const REFERENCES_HEADING_EN = 'Official references';

/**
 * The three headings the template has to know about, per language. Lets the
 * shared procedure component pick the right heading text with a single `lang`
 * rather than branching on the language at every use.
 */
export const DOCUMENTS_HEADING: Record<BodyLang, string> = {
  ms: DOCUMENTS_HEADING_MS,
  en: DOCUMENTS_HEADING_EN,
};

export const ELIGIBILITY_HEADING: Record<BodyLang, string> = {
  ms: ELIGIBILITY_HEADING_MS,
  en: ELIGIBILITY_HEADING_EN,
};

export const REFERENCES_HEADING: Record<BodyLang, string> = {
  ms: REFERENCES_HEADING_MS,
  en: REFERENCES_HEADING_EN,
};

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

/**
 * A short, stable fingerprint of a variant's document list, used to invalidate
 * stored ticks when the list itself changes.
 *
 * Computed at build time from the Malay source documents, which are the same
 * for both languages, so the Malay page and the English page hand the browser
 * the *same* fingerprint for a given variant. That is what lets ticks set in one
 * language survive a switch to the other: same key, same fingerprint. Editing
 * the Malay source (even to a list of the same length) changes the fingerprint,
 * so a rebuild drops ticks that no longer belong to the rows on screen.
 *
 * FNV-1a over the joined strings, base36 for compactness. Not for security,
 * only for identity: two lists of the same length but different wording must
 * produce different fingerprints.
 */
export function hashDocuments(items: readonly string[]): string {
  let h = 0x811c9dc5;
  const joined = items.join('');
  for (let i = 0; i < joined.length; i += 1) {
    h ^= joined.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/** Find a section by exact heading text. */
export function findSection(
  sections: ProcedureSection[],
  heading: string,
): ProcedureSection | undefined {
  return sections.find((section) => section.heading === heading);
}

/**
 * Index of the section the checklist is rendered after, or `-1` if that heading
 * is absent. The content validator requires it, so `-1` only happens for a body
 * that would already have failed the build. `heading` defaults to the Malay
 * eligibility heading; the English routes pass their own.
 */
export function eligibilityIndex(
  sections: ProcedureSection[],
  heading: string = ELIGIBILITY_HEADING_MS,
): number {
  return sections.findIndex((section) => section.heading === heading);
}

export interface Reference {
  /** Link text as authored, without the surrounding brackets. */
  text: string;
  url: string;
  /** Shown next to the text so a reader can see the domain before they tap. */
  hostname: string;
}

/** A whole line that is exactly one bullet holding exactly one Markdown link. */
const REFERENCE_ITEM_RE = /^-\s+\[([^\]]+)\]\((\S+)\)$/;

/**
 * Parse a references section into structured links, or `null` if the section is
 * anything other than a flat list of bare links.
 *
 * Returning `null` rather than a partial list is the point: the page falls back
 * to rendering the section as ordinary Markdown, so a contributor who adds a
 * note or a nested list loses the hostname affordance but never loses their
 * words. Every one of the three seeded procedures parses cleanly today.
 */
export function parseReferences(markdown: string): Reference[] | null {
  const lines = markdown
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');

  if (lines.length === 0) return null;

  const references: Reference[] = [];
  for (const line of lines) {
    const match = REFERENCE_ITEM_RE.exec(line);
    if (!match) return null;

    const text = match[1]?.trim() ?? '';
    const url = match[2] ?? '';
    let hostname: string;
    try {
      hostname = new URL(url).hostname;
    } catch {
      // A relative or malformed href has no hostname to show, which is the one
      // thing this rendering exists to provide.
      return null;
    }
    if (text === '' || hostname === '') return null;

    references.push({ text, url, hostname });
  }

  return references;
}
