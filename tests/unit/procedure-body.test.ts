import assert from 'node:assert/strict';
import { test } from 'node:test';
import { eligibilityIndex, findSection, splitSections } from '../../src/lib/procedure-body';

const BODY = `
## Siapa layak

- Warganegara Malaysia.
- Umur 13 tahun ke atas.

## Langkah

### Kaunter

1. Bawa MyKad.
2. Bayar RM200.

## Jebakan biasa

Satu perenggan.
`;

test('splitSections returns one section per H2, in file order', () => {
  const sections = splitSections(BODY);
  assert.deepEqual(
    sections.map((s) => s.heading),
    ['Siapa layak', 'Langkah', 'Jebakan biasa'],
  );
});

test('splitSections keeps the H3 and its content inside the parent H2 section', () => {
  const langkah = findSection(splitSections(BODY), 'Langkah');
  assert.ok(langkah);
  assert.match(langkah.markdown, /### Kaunter/);
  assert.match(langkah.markdown, /Bayar RM200\./);
  assert.doesNotMatch(langkah.markdown, /Jebakan biasa/);
});

test('splitSections excludes the H2 line itself from the section markdown', () => {
  const first = splitSections(BODY)[0];
  assert.ok(first);
  assert.doesNotMatch(first.markdown, /^##\s/m);
});

test('splitSections gives each section a slug usable as an anchor id', () => {
  const sections = splitSections(BODY);
  assert.deepEqual(
    sections.map((s) => s.slug),
    ['siapa-layak', 'langkah', 'jebakan-biasa'],
  );
});

test('splitSections keeps content that appears before the first H2', () => {
  const sections = splitSections('Nota pembuka.\n\n## Siapa layak\n\n- Sesiapa\n');
  assert.equal(sections.length, 2);
  assert.equal(sections[0]?.heading, null);
  assert.match(sections[0]?.markdown ?? '', /Nota pembuka\./);
});

test('splitSections ignores whitespace-only preamble', () => {
  const sections = splitSections('\n\n## Siapa layak\n\n- Sesiapa\n');
  assert.equal(sections.length, 1);
  assert.equal(sections[0]?.heading, 'Siapa layak');
});

test('splitSections does not split on a ## line inside a fenced code block', () => {
  const sections = splitSections('## Satu\n\n```\n## bukan tajuk\n```\n\n## Dua\n');
  assert.deepEqual(
    sections.map((s) => s.heading),
    ['Satu', 'Dua'],
  );
});

test('eligibilityIndex points at the section the checklist is slotted in after', () => {
  assert.equal(eligibilityIndex(splitSections(BODY)), 0);
});

test('eligibilityIndex counts a preamble section before the first H2', () => {
  assert.equal(eligibilityIndex(splitSections(`Nota pembuka.\n${BODY}`)), 1);
});

test('eligibilityIndex returns -1 when the eligibility heading is absent', () => {
  assert.equal(eligibilityIndex(splitSections('## Langkah\n\n1. Pergi ke kaunter.\n')), -1);
});

test('findSection returns undefined for a heading that is not present', () => {
  assert.equal(findSection(splitSections(BODY), 'Rujukan rasmi'), undefined);
});
