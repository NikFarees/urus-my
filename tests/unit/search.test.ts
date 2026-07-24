import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAX_EXPANDED_QUERIES, SYNONYM_GROUPS, expandQuery } from '../../src/lib/search';

/**
 * Synonym expansion is the site's answer to the fact that nobody searches in
 * the register the government writes in. Someone types `saman`, the procedure
 * says `kompaun`; someone types `IC`, the procedure says `MyKad`.
 *
 * Expansion happens before Pagefind is queried, and Pagefind ANDs the terms in
 * a single query string, so an expansion cannot be `saman kompaun` (that would
 * demand both words). It has to be a list of queries whose results are merged,
 * which is what `expandQuery` returns.
 */

test('every pair named in the brief is in the map', () => {
  const groups = SYNONYM_GROUPS.map((group) => group.map((term) => term.toLowerCase()));

  function groupWith(term: string): readonly string[] {
    const found = groups.find((group) => group.includes(term));
    assert.ok(found, `no synonym group contains "${term}"`);
    return found;
  }

  assert.ok(groupWith('saman').includes('kompaun'));
  assert.ok(groupWith('ic').includes('mykad'));
  assert.ok(groupWith('ic').includes('kad pengenalan'));
  assert.ok(groupWith('lesen').includes('lesen memandu'));
  assert.ok(groupWith('cukai').includes('lhdn'));
  assert.ok(groupWith('cukai').includes('e-filing'));
});

test('the reader own words come first, so an exact hit is never demoted', () => {
  assert.equal(expandQuery('saman')[0], 'saman');
  assert.equal(expandQuery('perbaharui pasport')[0], 'perbaharui pasport');
});

test('a colloquial term expands to its formal equivalent', () => {
  assert.deepEqual(expandQuery('saman'), ['saman', 'kompaun']);
});

test('expansion runs both ways, so the formal term also finds the colloquial one', () => {
  assert.deepEqual(expandQuery('kompaun'), ['kompaun', 'saman']);
});

test('one term can expand to several', () => {
  assert.deepEqual(expandQuery('IC'), ['ic', 'mykad', 'kad pengenalan']);
});

test('a query with no synonyms is returned unchanged and alone', () => {
  assert.deepEqual(expandQuery('perbaharui pasport'), ['perbaharui pasport']);
});

test('a multi word query expands only the word that has synonyms', () => {
  assert.deepEqual(expandQuery('bayar saman trafik'), [
    'bayar saman trafik',
    'bayar kompaun trafik',
  ]);
});

test('a multi word synonym is matched as a phrase, not word by word', () => {
  // `kad pengenalan` is two tokens; matching it as one phrase is what stops
  // `tukar alamat kad pengenalan` from turning into nonsense.
  assert.deepEqual(expandQuery('tukar alamat kad pengenalan'), [
    'tukar alamat kad pengenalan',
    'tukar alamat ic',
    'tukar alamat mykad',
  ]);
});

test('the longest matching phrase wins, so no term is expanded twice', () => {
  // `lesen memandu` contains `lesen`. Expanding the inner word as well would
  // produce `lesen memandu memandu`.
  const queries = expandQuery('lesen memandu');
  assert.deepEqual(queries, ['lesen memandu', 'lesen']);
  assert.ok(!queries.some((query) => query.includes('memandu memandu')));
});

test('two words with synonyms are each substituted, one at a time', () => {
  // One substitution per variant keeps the list linear. A cartesian product of
  // every combination would grow past anything worth sending to Pagefind.
  assert.deepEqual(expandQuery('saman IC'), [
    'saman ic',
    'kompaun ic',
    'saman mykad',
    'saman kad pengenalan',
  ]);
});

test('case and stray whitespace do not change the expansion', () => {
  assert.deepEqual(expandQuery('  SaMaN   '), ['saman', 'kompaun']);
  assert.deepEqual(expandQuery('bayar\tSAMAN'), ['bayar saman', 'bayar kompaun']);
});

test('a synonym is only matched as a whole word', () => {
  // `saman` inside `pesaman` is not the word `saman`.
  assert.deepEqual(expandQuery('pesaman'), ['pesaman']);
});

test('an empty or whitespace only query expands to nothing', () => {
  assert.deepEqual(expandQuery(''), []);
  assert.deepEqual(expandQuery('   '), []);
});

test('the expansion is capped so one query cannot fan out without limit', () => {
  const queries = expandQuery('saman ic cukai lesen kompaun mykad');
  assert.ok(queries.length <= MAX_EXPANDED_QUERIES);
  assert.equal(queries[0], 'saman ic cukai lesen kompaun mykad');
});

test('duplicates are removed', () => {
  const queries = expandQuery('saman saman');
  assert.equal(new Set(queries).size, queries.length);
});
