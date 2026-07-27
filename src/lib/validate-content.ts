import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { DOCUMENTS_HEADING_EN, DOCUMENTS_HEADING_MS } from './procedure-body';
import { procedureEnSchema, procedureSchema } from './schema';

/**
 * The required H2 headings for a Malay `procedures` body, in the exact wording
 * the plan mandates.
 *
 * `## Dokumen kena bawa` used to be one of them. It is not any more: the
 * checklist is per variant now and lives in each variant's `documents` field,
 * and the page renders the section itself. See `FORBIDDEN_HEADINGS_MS`.
 */
export const REQUIRED_HEADINGS_MS = [
  '## Siapa layak',
  '## Langkah',
  '## Jebakan biasa',
  '## Rujukan rasmi',
] as const;

/**
 * Headings a Malay body may no longer carry.
 *
 * Without this the old `## Dokumen kena bawa` check would just be deleted, and
 * a contributor could paste a document list back into the body where nothing
 * renders it and nothing validates it. Failing the build instead points them at
 * the variant field that does get rendered.
 */
export const FORBIDDEN_HEADINGS_MS = [`## ${DOCUMENTS_HEADING_MS}`] as const;

/**
 * English equivalents used in the `proceduresEn` body.
 *
 * `## Documents to bring` is deliberately not one of them, mirroring the Malay
 * side: the English checklist now lives in each variant's `documents` frontmatter
 * field and the page renders the section itself, so a body must not also carry
 * it. See `FORBIDDEN_HEADINGS_EN`.
 */
export const REQUIRED_HEADINGS_EN = [
  '## Who is eligible',
  '## Steps',
  '## Common pitfalls',
  '## Official references',
] as const;

/**
 * Headings a `proceduresEn` body may no longer carry, the English counterpart of
 * `FORBIDDEN_HEADINGS_MS`. Without it a contributor could paste an English
 * document list back into the body, where nothing renders it, nothing validates
 * its item-count parity against the Malay source, and the two would drift.
 */
export const FORBIDDEN_HEADINGS_EN = [`## ${DOCUMENTS_HEADING_EN}`] as const;

export interface ParsedMarkdownEntry {
  /** id derived from the filename (without extension), matching Astro's content layer glob loader. */
  id: string;
  data: unknown;
  content: string;
  filePath: string;
}

/**
 * Recursively collect every `.md` file under `dir`, matching the recursive
 * `**\/*.md` glob pattern `src/content.config.ts` uses to load content — a
 * non-recursive scan here would silently skip procedures Astro still renders
 * from subdirectories.
 */
function collectMarkdownFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return collectMarkdownFiles(fullPath);
    }
    return entry.isFile() && entry.name.endsWith('.md') ? [fullPath] : [];
  });
}

/** Read every `.md` file under a directory (recursively) and parse its frontmatter + body. */
export function readMarkdownDir(dir: string): ParsedMarkdownEntry[] {
  if (!fs.existsSync(dir)) {
    return [];
  }
  return collectMarkdownFiles(dir).map((filePath) => {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = matter(raw);
    // Posix-style relative path (matching Astro's glob loader id), extension stripped.
    const relativePath = path.relative(dir, filePath).split(path.sep).join('/');
    return {
      id: relativePath.slice(0, -path.extname(relativePath).length),
      data: parsed.data,
      content: parsed.content,
      filePath,
    };
  });
}

/**
 * Throw with a message naming the file when a required heading is absent.
 *
 * A heading only counts if it appears as its own line (after trimming
 * trailing whitespace/`\r`): a bare substring match would also accept a
 * heading rendered at the wrong level (e.g. `### Dokumen kena bawa`, which
 * contains `## Dokumen kena bawa` as a substring) or the same words
 * appearing mid-paragraph in the body.
 */
export function assertHeadingsPresent(
  content: string,
  headings: readonly string[],
  filePath: string,
): void {
  const lines = content.split('\n').map((line) => line.trimEnd());
  for (const heading of headings) {
    if (!lines.includes(heading)) {
      throw new Error(`${filePath}: missing required heading "${heading}"`);
    }
  }
}

/**
 * Throw with a message naming the file when a heading that has been retired is
 * still present. Same line-anchored matching as `assertHeadingsPresent`, so the
 * words appearing mid-paragraph do not trip it.
 */
export function assertHeadingsAbsent(
  content: string,
  headings: readonly string[],
  filePath: string,
): void {
  const lines = content.split('\n').map((line) => line.trimEnd());
  for (const heading of headings) {
    if (lines.includes(heading)) {
      throw new Error(
        `${filePath}: heading "${heading}" is no longer allowed in the body. ` +
          `Each variant carries its own checklist in its "documents" field instead.`,
      );
    }
  }
}

/**
 * Throw when any variant carries an empty checklist.
 *
 * This reads raw frontmatter and runs before the schema does, on purpose. The
 * schema rejects the same thing, but reports it as a zod issue path like
 * `variants.1.documents`. On a procedure with six variants that is a worse
 * message than the variant's own id, and the checklist is the one thing on the
 * page a reader actually acts on, so the failure deserves to be legible.
 * Anything that is not shaped like a variant list is left to the schema.
 */
export function assertVariantDocuments(data: unknown, filePath: string): void {
  const variants = (data as { variants?: unknown } | null)?.variants;
  if (!Array.isArray(variants)) return;

  variants.forEach((raw, index) => {
    const variant = raw as { id?: unknown; documents?: unknown } | null;
    const id = typeof variant?.id === 'string' ? variant.id : `#${index}`;
    const documents = variant?.documents;
    if (!Array.isArray(documents) || documents.length === 0) {
      throw new Error(`${filePath}: variant "${id}" has no documents`);
    }
  });
}

/**
 * Throw when an English variant's checklist has a different number of items than
 * its Malay source variant of the same id.
 *
 * This is the guard that makes option A safe: the English `documents` are a
 * hand translation of the Malay list, and the one thing a translation must not
 * do to a checklist is quietly lose or gain a line. Counts, not contents, are
 * compared: the wording is meant to differ, the number of things you carry to
 * the counter is not. Runs only once the variant id sets are known to agree, so
 * a missing counterpart is reported as an id disagreement, not a parity error.
 *
 * This is a count check, not an order check, and that is a real limitation, not
 * an oversight: the checklist is rendered positionally (English document index
 * i is assumed to be the translation of Malay document index i, see
 * `ProcedurePage.astro`'s `documentItems` and the client-side `documents`
 * arrays), but the two lists are prose in different languages, so nothing here
 * can compare their *contents* to notice a reorder. A translator who keeps the
 * count right but silently swaps two lines produces a build that still passes
 * and a page where every row after the swap is mislabeled. Catching that would
 * need a stable per-item key carried by both languages, which is a bigger
 * schema change than this validator makes on its own (see the discussion on the
 * finding this guards, and the `documents` field doc comments in `schema.ts` and
 * in the `proceduresEn` content files). Until that lands, the error message
 * below names the ordering rule explicitly, so a contributor who trips the
 * count check at least learns the rule the count check cannot itself enforce.
 */
export function assertDocumentsParity(
  msVariants: { id: string; documents: string[] }[],
  enVariants: { id: string; documents: string[] }[],
  msFilePath: string,
  enFilePath: string,
): void {
  const enById = new Map(enVariants.map((v) => [v.id, v]));
  for (const ms of msVariants) {
    const en = enById.get(ms.id);
    if (!en) continue;
    if (en.documents.length !== ms.documents.length) {
      throw new Error(
        `${enFilePath} / ${msFilePath}: variant "${ms.id}" has ${en.documents.length} ` +
          `English document(s) but its Malay source has ${ms.documents.length}. ` +
          `The English checklist must translate every Malay item, one for one, in the same ` +
          `order: English document index i must be the translation of Malay document index i. ` +
          `This check only compares counts, so it cannot detect a reorder that keeps the count ` +
          `the same; keep the order correct by hand.`,
      );
    }
  }
}

function variantIdSet(variants: { id: string }[]): Set<string> {
  return new Set(variants.map((v) => v.id));
}

function sameSet(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false;
  for (const item of a) {
    if (!b.has(item)) return false;
  }
  return true;
}

/**
 * Cross-validate a Malay `procedures` entry against its English `proceduresEn`
 * counterpart: matching ids must exist on both sides, schemas must be valid,
 * variant id sets must agree, and both bodies must carry all five required
 * headings (in the appropriate language). Throws on the first violation found,
 * naming the offending file.
 */
export function validateProcedurePair(
  msEntry: ParsedMarkdownEntry,
  enEntry: ParsedMarkdownEntry | undefined,
): void {
  assertVariantDocuments(msEntry.data, msEntry.filePath);

  const msResult = procedureSchema.safeParse(msEntry.data);
  if (!msResult.success) {
    throw new Error(`${msEntry.filePath}: schema validation failed: ${msResult.error.message}`);
  }
  assertHeadingsPresent(msEntry.content, REQUIRED_HEADINGS_MS, msEntry.filePath);
  assertHeadingsAbsent(msEntry.content, FORBIDDEN_HEADINGS_MS, msEntry.filePath);

  if (!enEntry) {
    throw new Error(
      `${msEntry.filePath}: no matching proceduresEn entry found for id "${msEntry.id}"`,
    );
  }

  const enResult = procedureEnSchema.safeParse(enEntry.data);
  if (!enResult.success) {
    throw new Error(`${enEntry.filePath}: schema validation failed: ${enResult.error.message}`);
  }
  assertHeadingsPresent(enEntry.content, REQUIRED_HEADINGS_EN, enEntry.filePath);
  assertHeadingsAbsent(enEntry.content, FORBIDDEN_HEADINGS_EN, enEntry.filePath);

  const msVariantIds = variantIdSet(msResult.data.variants);
  const enVariantIds = variantIdSet(enResult.data.variants);
  if (!sameSet(msVariantIds, enVariantIds)) {
    throw new Error(
      `${msEntry.filePath} / ${enEntry.filePath}: variant ids disagree ` +
        `(procedures: [${[...msVariantIds].join(', ')}], ` +
        `proceduresEn: [${[...enVariantIds].join(', ')}])`,
    );
  }

  assertDocumentsParity(
    msResult.data.variants,
    enResult.data.variants,
    msEntry.filePath,
    enEntry.filePath,
  );
}

/**
 * Validate every entry in the Malay `procedures` directory against its English
 * `proceduresEn` counterpart. Also flags English entries with no Malay source.
 * Throws on the first problem found, naming the offending file.
 */
export function validateProceduresCollections(msDir: string, enDir: string): void {
  const msEntries = readMarkdownDir(msDir);
  const enEntries = readMarkdownDir(enDir);
  const enById = new Map(enEntries.map((e) => [e.id, e]));
  const msIds = new Set(msEntries.map((e) => e.id));

  for (const msEntry of msEntries) {
    validateProcedurePair(msEntry, enById.get(msEntry.id));
  }

  for (const enEntry of enEntries) {
    if (!msIds.has(enEntry.id)) {
      throw new Error(
        `${enEntry.filePath}: no matching procedures entry found for id "${enEntry.id}"`,
      );
    }
  }
}
