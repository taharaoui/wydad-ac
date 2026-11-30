// Morocco's switch to UTC+0 (20 Sep 2026) and the French matchday ordinal (run: npm run test:unit)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createTranslator } from 'next-intl';
import { parseDate } from '../src/lib/ticketing';
import { BASKETBALL_FIXTURES } from '../src/lib/basketball';

test('ticketing dates: UTC+1 before 20 Sep 2026, UTC+0 from that day', () => {
  assert.equal(parseDate('dimanche, 13 septembre 2026 - 21:00')?.toISOString(), '2026-09-13T20:00:00.000Z');
  assert.equal(parseDate('dimanche, 20 septembre 2026 - 21:00')?.toISOString(), '2026-09-20T21:00:00.000Z');
  assert.equal(parseDate('lundi, 30 novembre 2026 - 19:00')?.toISOString(), '2026-11-30T19:00:00.000Z');
  // No time on the platform: the end of that day, in Casablanca
  assert.equal(parseDate('samedi, 5 décembre 2026')?.toISOString(), '2026-12-05T23:00:00.000Z');
  assert.equal(parseDate('date à confirmer'), null);
});

test('bundled basketball games tip off at 19:00 in Casablanca, which is 19:00 UTC since 20 Sep 2026', () => {
  for (const id of ['bb-wac-fus-2026-10-26', 'bb-wac-ass-2026-11-30']) {
    const game = BASKETBALL_FIXTURES.find((m) => m.id === id);
    assert.ok(game, id);
    assert.match(game.kickoff, /T19:00:00Z$/, id);
  }
});

test('French matchday: "1re journée", then "{n}e journée"', () => {
  const fr = JSON.parse(fs.readFileSync('messages/fr.json', 'utf8'));
  const t = createTranslator({ locale: 'fr', messages: fr, namespace: 'basketball' });
  const format = (n: number) => t('matchday', { n });
  assert.equal(format(1), '1re journée');
  assert.equal(format(2), '2e journée');
  assert.equal(format(11), '11e journée');
  assert.equal(format(21), '21e journée');
});
