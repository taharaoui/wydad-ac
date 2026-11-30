// Without Supabase settings, the basketball pages show lib/basketball.ts and query nothing
// (run: npm run test:unit)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASKETBALL_FIXTURES, BASKETBALL_STANDINGS, BASKETBALL_TICKETS } from '../src/lib/basketball';

// The settings are read when the module loads: cleared first, then the module is imported
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
let fetched = 0;
globalThis.fetch = (async () => {
  fetched++;
  throw new Error('no request expected');
}) as typeof fetch;

test('Supabase not configured: bundled games and table, no request', async () => {
  const club = await import('../src/lib/cms/club');
  assert.deepEqual(await club.getManualFixtures('basketball'), { matches: BASKETBALL_FIXTURES, tickets: BASKETBALL_TICKETS });
  assert.deepEqual(await club.getBasketballStandings(), BASKETBALL_STANDINGS);
  assert.equal(fetched, 0);
});
