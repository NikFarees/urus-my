import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readMarkdownDir } from '../../src/lib/validate-content';
import { procedureSchema } from '../../src/lib/schema';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(__dirname, '..', 'fixtures');

test('a valid procedure passes schema validation', () => {
  const [entry] = readMarkdownDir(path.join(FIXTURES, 'valid', 'procedures'));
  const result = procedureSchema.safeParse(entry.data);
  assert.equal(result.success, true);
});

test('a procedure missing last_verified fails schema validation', () => {
  const [entry] = readMarkdownDir(path.join(FIXTURES, 'missing-last-verified', 'procedures'));
  const result = procedureSchema.safeParse(entry.data);
  assert.equal(result.success, false);
  if (!result.success) {
    assert.ok(
      result.error.issues.some((issue) => issue.path.join('.') === 'last_verified'),
      'expected a validation issue on the last_verified field',
    );
  }
});

test('a procedure with a bad category fails schema validation', () => {
  const [entry] = readMarkdownDir(path.join(FIXTURES, 'bad-category', 'procedures'));
  const result = procedureSchema.safeParse(entry.data);
  assert.equal(result.success, false);
  if (!result.success) {
    assert.ok(
      result.error.issues.some((issue) => issue.path.join('.') === 'category'),
      'expected a validation issue on the category field',
    );
  }
});

test('a procedure with no source_note still passes schema validation', () => {
  const [entry] = readMarkdownDir(path.join(FIXTURES, 'valid', 'procedures'));
  const result = procedureSchema.safeParse(entry.data);
  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.source_note, undefined);
  }
});

/** The first variant of the `valid` fixture, as a plain object we can mutate. */
function firstVariantOf(data: unknown): Record<string, unknown> {
  const variants = (data as { variants: Record<string, unknown>[] }).variants;
  return { ...variants[0]! };
}

function procedureWithVariant(data: unknown, variant: Record<string, unknown>): unknown {
  return { ...(data as Record<string, unknown>), variants: [variant] };
}

test('a variant with no documents field fails schema validation', () => {
  const [entry] = readMarkdownDir(path.join(FIXTURES, 'valid', 'procedures'));
  const variant = firstVariantOf(entry.data);
  delete variant.documents;
  const result = procedureSchema.safeParse(procedureWithVariant(entry.data, variant));
  assert.equal(result.success, false);
  if (!result.success) {
    assert.ok(
      result.error.issues.some((issue) => issue.path.join('.') === 'variants.0.documents'),
      'expected a validation issue on the documents field of the first variant',
    );
  }
});

test('a variant with an empty documents array fails schema validation', () => {
  const [entry] = readMarkdownDir(path.join(FIXTURES, 'valid', 'procedures'));
  const result = procedureSchema.safeParse(
    procedureWithVariant(entry.data, { ...firstVariantOf(entry.data), documents: [] }),
  );
  assert.equal(result.success, false);
  if (!result.success) {
    assert.ok(
      result.error.issues.some((issue) => issue.path.join('.') === 'variants.0.documents'),
      'expected a validation issue on the documents field of the first variant',
    );
  }
});

test('a variant with a blank document string fails schema validation', () => {
  const [entry] = readMarkdownDir(path.join(FIXTURES, 'valid', 'procedures'));
  const result = procedureSchema.safeParse(
    procedureWithVariant(entry.data, { ...firstVariantOf(entry.data), documents: ['   '] }),
  );
  assert.equal(result.success, false);
});

test('every variant keeps its own documents, in the order they were written', () => {
  const [entry] = readMarkdownDir(path.join(FIXTURES, 'valid', 'procedures'));
  const result = procedureSchema.safeParse(entry.data);
  assert.equal(result.success, true);
  if (result.success) {
    assert.deepEqual(
      result.data.variants.map((variant) => variant.documents),
      [['Sijil kelahiran asal'], ['Nombor rujukan permohonan']],
    );
  }
});

test('a procedure with a source_note validates and keeps the value', () => {
  const [entry] = readMarkdownDir(path.join(FIXTURES, 'valid', 'procedures'));
  const withNote = {
    ...(entry.data as Record<string, unknown>),
    source_note:
      'Sumber ini dibaca daripada salinan Internet Archive kerana laman rasmi tidak dapat dihubungi.',
  };
  const result = procedureSchema.safeParse(withNote);
  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(
      result.data.source_note,
      'Sumber ini dibaca daripada salinan Internet Archive kerana laman rasmi tidak dapat dihubungi.',
    );
  }
});
