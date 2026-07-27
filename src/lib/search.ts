/**
 * Query expansion for the homepage search.
 *
 * Pagefind's Malay stemming is unverified, and in any case stemming would not
 * help here: the gap is not between `saman` and `saman-saman`, it is between
 * the word a person says and the word a government form prints. `saman` and
 * `kompaun` are the same thing to a reader and unrelated strings to an index.
 *
 * Pagefind ANDs the terms inside one query string, so `saman kompaun` would ask
 * for documents containing both. Expansion therefore produces a *list* of
 * queries to run, and the caller merges the result sets.
 *
 * Plain TypeScript with no Astro or DOM imports, so the unit tests can import
 * it directly and the browser bundle stays tiny.
 */

/**
 * One set of interchangeable terms. Every term in a group expands to every
 * other term in the same group, so the map does not have to be written twice
 * (`saman` finds `kompaun` and `kompaun` finds `saman` from one line).
 *
 * Terms may be multiple words. They are matched case-insensitively and only on
 * whole word boundaries.
 */
export type SynonymGroup = readonly string[];

/**
 * The synonym map. Grow it by adding a group, or by adding a term to a group.
 * Keep terms lowercase: matching is case-insensitive and the expanded queries
 * are lowercased anyway.
 */
export const SYNONYM_GROUPS: readonly SynonymGroup[] = [
  ['saman', 'kompaun'],
  ['ic', 'mykad', 'kad pengenalan'],
  ['lesen', 'lesen memandu'],
  ['cukai', 'lhdn', 'e-filing'],
];

/**
 * Ceiling on how many queries one expansion may produce. Each query is a round
 * trip into the Pagefind index on every keystroke, so a query stuffed with
 * synonyms must not be able to multiply without bound.
 */
export const MAX_EXPANDED_QUERIES = 8;

/** Lowercase, collapse every run of whitespace, and trim. */
function normalise(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ');
}

interface Match {
  /** Index of the first token of the matched phrase. */
  start: number;
  /** Number of tokens the matched phrase covers. */
  length: number;
  /** The other terms in the matched term's group. */
  alternatives: readonly string[];
}

/**
 * Find every synonym term occurring in `tokens`, longest phrase first so that
 * `lesen memandu` is matched as one term rather than as the word `lesen` with
 * `memandu` left over. Matches never overlap: once tokens are claimed by a
 * longer phrase, a shorter phrase inside them is not reported.
 */
function findMatches(tokens: readonly string[]): Match[] {
  const terms: { words: string[]; group: SynonymGroup; term: string }[] = [];
  for (const group of SYNONYM_GROUPS) {
    for (const term of group) {
      terms.push({ words: normalise(term).split(' '), group, term });
    }
  }
  terms.sort((a, b) => b.words.length - a.words.length);

  const claimed = new Array<boolean>(tokens.length).fill(false);
  const matches: Match[] = [];

  for (const { words, group, term } of terms) {
    for (let start = 0; start + words.length <= tokens.length; start += 1) {
      let hit = true;
      for (let offset = 0; offset < words.length; offset += 1) {
        if (claimed[start + offset] || tokens[start + offset] !== words[offset]) {
          hit = false;
          break;
        }
      }
      if (!hit) continue;

      for (let offset = 0; offset < words.length; offset += 1) claimed[start + offset] = true;
      matches.push({
        start,
        length: words.length,
        alternatives: group.filter((other) => normalise(other) !== normalise(term)),
      });
    }
  }

  return matches.sort((a, b) => a.start - b.start);
}

/**
 * Expand a raw query into the list of queries to run against the index.
 *
 * The reader's own words are always first, so an exact match is never pushed
 * below a synonym's. After that comes one variant per synonym substitution,
 * each replacing a single matched term and leaving the rest of the query alone:
 * `bayar saman trafik` becomes `bayar kompaun trafik`, not a cartesian product
 * of every word in the query.
 *
 * Returns an empty list for an empty query, which is the caller's signal to
 * show the full directory rather than an empty result set.
 */
export function expandQuery(query: string): string[] {
  const normalised = normalise(query);
  if (normalised === '') return [];

  const tokens = normalised.split(' ');
  const queries = [normalised];
  const seen = new Set(queries);

  for (const match of findMatches(tokens)) {
    for (const alternative of match.alternatives) {
      const swapped = [
        ...tokens.slice(0, match.start),
        ...normalise(alternative).split(' '),
        ...tokens.slice(match.start + match.length),
      ].join(' ');

      if (seen.has(swapped)) continue;
      seen.add(swapped);
      queries.push(swapped);
      if (queries.length >= MAX_EXPANDED_QUERIES) return queries;
    }
  }

  return queries;
}
