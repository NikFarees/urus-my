import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BADGE_TEXT, channelOf } from '../../src/lib/badge';

/**
 * A procedure-level badge has to answer "can I do this from my phone" for a
 * whole procedure, while `can_do_online` is a fact about one variant. Passport
 * renewal is the awkward case: four of its six variants are counter only.
 */

const online = { can_do_online: true };
const counter = { can_do_online: false };

test('every variant online means the procedure is online', () => {
  assert.equal(channelOf([online]), 'online');
  assert.equal(channelOf([online, online]), 'online');
});

test('no variant online means the procedure is counter only', () => {
  assert.equal(channelOf([counter]), 'counter');
  assert.equal(channelOf([counter, counter]), 'counter');
});

test('a procedure with both is mixed, never a bare online', () => {
  assert.equal(channelOf([counter, counter, online, counter]), 'mixed');
  assert.equal(channelOf([online, counter]), 'mixed');
});

test('an empty variant list falls back to counter, the safer claim', () => {
  // The schema forbids this, but a badge that over-promises is worse than a
  // badge that sends someone to a counter they did not need.
  assert.equal(channelOf([]), 'counter');
});

test('the mixed label does not read as a promise that online is available', () => {
  const mixed = BADGE_TEXT.ms.mixed;
  assert.notEqual(mixed, BADGE_TEXT.ms.online);
  assert.match(mixed, /ikut keadaan/);
});

test('badge strings exist for both languages so Task 5 has nothing to restructure', () => {
  for (const lang of ['ms', 'en'] as const) {
    for (const channel of ['online', 'counter', 'mixed'] as const) {
      assert.equal(typeof BADGE_TEXT[lang][channel], 'string');
      assert.ok(BADGE_TEXT[lang][channel].length > 0);
    }
  }
});

test('the Malay online and counter strings match what the procedure page already shows', () => {
  assert.equal(BADGE_TEXT.ms.online, 'Boleh buat online');
  assert.equal(BADGE_TEXT.ms.counter, 'Kena pergi kaunter');
});
