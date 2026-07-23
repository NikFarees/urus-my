import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { procedureEnSchema, procedureSchema } from './schema';

/**
 * The five required H2 headings for a Malay `procedures` body, in the exact
 * wording the plan mandates.
 */
export const REQUIRED_HEADINGS_MS = [
  '## Siapa layak',
  '## Dokumen kena bawa',
  '## Langkah',
  '## Jebakan biasa',
  '## Rujukan rasmi',
] as const;

/**
 * English equivalents used in the `proceduresEn` body.
 */
export const REQUIRED_HEADINGS_EN = [
  '## Who is eligible',
  '## Documents to bring',
  '## Steps',
  '## Common pitfalls',
  '## Official references',
] as const;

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
  const msResult = procedureSchema.safeParse(msEntry.data);
  if (!msResult.success) {
    throw new Error(`${msEntry.filePath}: schema validation failed: ${msResult.error.message}`);
  }
  assertHeadingsPresent(msEntry.content, REQUIRED_HEADINGS_MS, msEntry.filePath);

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

  const msVariantIds = variantIdSet(msResult.data.variants);
  const enVariantIds = variantIdSet(enResult.data.variants);
  if (!sameSet(msVariantIds, enVariantIds)) {
    throw new Error(
      `${msEntry.filePath} / ${enEntry.filePath}: variant ids disagree ` +
        `(procedures: [${[...msVariantIds].join(', ')}], ` +
        `proceduresEn: [${[...enVariantIds].join(', ')}])`,
    );
  }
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
