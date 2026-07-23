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

test('a procedure with a source_note validates and keeps the value', () => {
  const [entry] = readMarkdownDir(path.join(FIXTURES, 'valid', 'procedures'));
  const withNote = {
    ...(entry.data as Record<string, unknown>),
    source_note: 'Sumber ini dibaca daripada salinan Internet Archive kerana laman rasmi tidak dapat dihubungi.',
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
