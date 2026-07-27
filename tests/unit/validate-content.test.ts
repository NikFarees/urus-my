import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateProceduresCollections } from '../../src/lib/validate-content';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(__dirname, '..', 'fixtures');

test('a valid ms/en procedure pair passes cross-validation', () => {
  assert.doesNotThrow(() =>
    validateProceduresCollections(
      path.join(FIXTURES, 'valid', 'procedures'),
      path.join(FIXTURES, 'valid', 'procedures-en'),
    ),
  );
});

test('mismatched variant ids across languages fail cross-validation', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'mismatched-variants', 'procedures'),
        path.join(FIXTURES, 'mismatched-variants', 'procedures-en'),
      ),
    /variant ids disagree/,
  );
});

test('a body missing "Langkah" fails cross-validation', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'missing-heading', 'procedures'),
        path.join(FIXTURES, 'missing-heading', 'procedures-en'),
      ),
    /missing required heading "## Langkah"/,
  );
});

test('a variant with an empty documents list fails cross-validation', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'empty-documents', 'procedures'),
        path.join(FIXTURES, 'empty-documents', 'procedures-en'),
      ),
    /variant "online" has no documents/,
  );
});

test('a body that still carries the "Dokumen kena bawa" heading fails cross-validation', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'documents-in-body', 'procedures'),
        path.join(FIXTURES, 'documents-in-body', 'procedures-en'),
      ),
    /heading "## Dokumen kena bawa" is no longer allowed/,
  );
});

test('an English variant whose document count differs from its Malay source fails cross-validation', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'mismatched-documents', 'procedures'),
        path.join(FIXTURES, 'mismatched-documents', 'procedures-en'),
      ),
    /variant "kaunter" has 1 English document\(s\) but its Malay source has 2/,
  );
});

/**
 * The count check is the only guarantee this validator can offer without
 * per-item keys (see the doc comment on `assertDocumentsParity`). Since a
 * contributor's first encounter with the ordering rule is usually this error
 * message, it has to teach the rule, not just report the count.
 */
test('the document count error names the index-alignment rule, so a contributor learns the ordering requirement', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'mismatched-documents', 'procedures'),
        path.join(FIXTURES, 'mismatched-documents', 'procedures-en'),
      ),
    (error: unknown) => {
      assert.ok(error instanceof Error);
      assert.match(
        error.message,
        /in the same order: English document index i must be the translation of Malay document index i/,
      );
      assert.match(
        error.message,
        /this check only compares counts.*cannot detect a reorder that keeps the count the same/i,
      );
      return true;
    },
  );
});

/**
 * Honest characterization of the real guarantee, not an aspirational one: a
 * translator who keeps the count right but silently swaps the order of two
 * items is not caught. Catching this would need a stable per-item key carried
 * by both languages (a bigger schema change, tracked separately); a pure count
 * check cannot compare wording across languages to notice a reorder. This test
 * exists so a future change that accidentally starts silently "fixing" this
 * (without a real per-item key) does not get mistaken for a genuine fix.
 */
test('a same-length English document list that has been silently reordered still passes cross-validation (documented limitation)', () => {
  assert.doesNotThrow(() =>
    validateProceduresCollections(
      path.join(FIXTURES, 'reordered-documents', 'procedures'),
      path.join(FIXTURES, 'reordered-documents', 'procedures-en'),
    ),
  );
});

test('a procedures entry with no matching proceduresEn entry fails', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'no-english-counterpart', 'procedures'),
        path.join(FIXTURES, 'no-english-counterpart', 'procedures-en'), // intentionally absent
      ),
    /no matching proceduresEn entry/,
  );
});

test('cross-validation passes on two empty collections', () => {
  assert.doesNotThrow(() =>
    validateProceduresCollections(
      path.join(FIXTURES, 'empty', 'procedures'),
      path.join(FIXTURES, 'empty', 'procedures-en'),
    ),
  );
});

test('a heading at the wrong level (H3 instead of H2) fails cross-validation', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'wrong-heading-level', 'procedures'),
        path.join(FIXTURES, 'wrong-heading-level', 'procedures-en-does-not-exist'),
      ),
    /missing required heading "## Langkah"/,
  );
});

test('a procedure nested one directory deep is found and a variant mismatch there is caught', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'nested-procedure', 'procedures'),
        path.join(FIXTURES, 'nested-procedure', 'procedures-en'),
      ),
    /variant ids disagree/,
  );
});

test('heading text appearing mid-paragraph does not satisfy the heading check', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'heading-in-prose', 'procedures'),
        path.join(FIXTURES, 'heading-in-prose', 'procedures-en-does-not-exist'),
      ),
    /missing required heading "## Langkah"/,
  );
});
