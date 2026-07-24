/**
 * The online / counter badge, at the level of a whole procedure.
 *
 * `can_do_online` is a fact about a single variant. A search result is a whole
 * procedure, and `renew-pasport` has four counter variants and two online ones,
 * so neither `Boleh buat online` nor `Kena pergi kaunter` is true of it.
 *
 * Answering "any variant is online" with a plain online badge would be the
 * worst outcome: a 60 year old renewing at a counter would read "boleh buat
 * online", plan an evening on a laptop, and find out on the day that their
 * route was never online. So a procedure that is genuinely both says so, and
 * says that the answer depends on the reader's situation.
 */

export type Channel = 'online' | 'counter' | 'mixed';

/** Only the field that decides the badge, so callers can pass whole variants. */
export interface HasOnlineFlag {
  can_do_online: boolean;
}

/**
 * `online` only when every variant is online, `counter` only when none is, and
 * `mixed` otherwise. An empty list is reported as `counter`: the schema forbids
 * it, and if it ever happened, under-promising is the harmless direction.
 */
export function channelOf(variants: readonly HasOnlineFlag[]): Channel {
  if (variants.length === 0) return 'counter';
  const online = variants.filter((variant) => variant.can_do_online).length;
  if (online === variants.length) return 'online';
  if (online === 0) return 'counter';
  return 'mixed';
}

export type BadgeLang = 'ms' | 'en';

/**
 * Badge text per language. The Malay `online` and `counter` strings are the
 * exact strings the procedure page has shown since Task 2, so a reader meets
 * the same words in the search results and on the page they land on.
 */
export const BADGE_TEXT = {
  ms: {
    online: 'Boleh buat online',
    counter: 'Kena pergi kaunter',
    mixed: 'Ada pilihan online, ikut keadaan',
  },
  en: {
    online: 'Can be done online',
    counter: 'Counter visit needed',
    mixed: 'Online for some cases only',
  },
} as const satisfies Record<BadgeLang, Record<Channel, string>>;

/** CSS modifier that goes with a channel, so the colour never drifts from the text. */
export function badgeClass(channel: Channel): string {
  return `badge--${channel}`;
}
