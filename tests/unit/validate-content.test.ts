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

test('a body missing "Dokumen kena bawa" fails cross-validation', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'missing-heading', 'procedures'),
        path.join(FIXTURES, 'missing-heading', 'procedures-en'),
      ),
    /missing required heading "## Dokumen kena bawa"/,
  );
});

test('a procedures entry with no matching proceduresEn entry fails', () => {
  assert.throws(
    () =>
      validateProceduresCollections(
        path.join(FIXTURES, 'valid', 'procedures'),
        path.join(FIXTURES, 'bad-category', 'procedures-en'), // deliberately empty
      ),
    /no matching proceduresEn entry/,
  );
});
