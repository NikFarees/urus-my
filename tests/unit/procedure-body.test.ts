import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DOCUMENTS_HEADING_MS,
  extractListItems,
  findSection,
  splitSections,
} from '../../src/lib/procedure-body';

const BODY = `
## Siapa layak

- Warganegara Malaysia.
- Umur 13 tahun ke atas.

## Dokumen kena bawa

- MyKad, atau Dokumen Pengenalan Sementara
- Pasport Malaysia terakhir yang digunakan
- Sijil kelahiran pemohon, untuk pemohon bawah 18 tahun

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
    ['Siapa layak', 'Dokumen kena bawa', 'Langkah', 'Jebakan biasa'],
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
    ['siapa-layak', 'dokumen-kena-bawa', 'langkah', 'jebakan-biasa'],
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

test('extractListItems pulls every top-level bullet as plain text', () => {
  const docs = findSection(splitSections(BODY), DOCUMENTS_HEADING_MS);
  assert.ok(docs);
  assert.deepEqual(extractListItems(docs.markdown), [
    'MyKad, atau Dokumen Pengenalan Sementara',
    'Pasport Malaysia terakhir yang digunakan',
    'Sijil kelahiran pemohon, untuk pemohon bawah 18 tahun',
  ]);
});

test('extractListItems joins a wrapped continuation line into its bullet', () => {
  assert.deepEqual(extractListItems('- Satu baris\n  sambung di sini\n- Dua\n'), [
    'Satu baris sambung di sini',
    'Dua',
  ]);
});

test('extractListItems stops at the first non-list block after the list', () => {
  assert.deepEqual(extractListItems('- Satu\n- Dua\n\nPerenggan selepas senarai.\n\n- Tiga\n'), [
    'Satu',
    'Dua',
  ]);
});

test('extractListItems skips an intro paragraph that precedes the list', () => {
  assert.deepEqual(extractListItems('Bawa yang berikut:\n\n- Satu\n- Dua\n'), ['Satu', 'Dua']);
});

test('extractListItems returns an empty array when there is no list', () => {
  assert.deepEqual(extractListItems('Tiada senarai di sini.\n'), []);
});

test('findSection returns undefined for a heading that is not present', () => {
  assert.equal(findSection(splitSections(BODY), 'Rujukan rasmi'), undefined);
});
