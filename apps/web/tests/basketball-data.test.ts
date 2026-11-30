// Basketball games and standings read from Supabase as soon as it is configured (without
// CMS_SOURCE), with the content of lib/basketball.ts when nothing is published or the read fails.
// Supabase's REST API is played by a stub of fetch. (run: npm run test:unit)
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASKETBALL_FIXTURES, BASKETBALL_STANDINGS, BASKETBALL_TICKETS, standingDiff } from '../src/lib/basketball';

type Row = Record<string, unknown>;
type Club = typeof import('../src/lib/cms/club');

const LEAGUE = '10000000-0000-4000-8000-000000000001';
const WAC = '20000000-0000-4000-8000-000000000001';
const ASS = '20000000-0000-4000-8000-000000000002';
const MAS = '20000000-0000-4000-8000-000000000003';
const TICKETS = 'https://wydad.ticketing.ma/event/390/WAC-vs-ASS';

let tables: Record<string, Row[]> = {};
let failing = false;
const requests: { table: string; query: URLSearchParams; tags: string[] }[] = [];

/** PostgREST as the readers use it: eq and in filters, JSON arrays */
async function stubFetch(input: string | URL | Request, init?: RequestInit & { next?: { tags?: string[] } }): Promise<Response> {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  const table = url.pathname.replace('/rest/v1/', '');
  requests.push({ table, query: url.searchParams, tags: init?.next?.tags ?? [] });
  if (failing) return Response.json({ message: 'upstream unavailable', code: 'XX000' }, { status: 500 });
  let rows = tables[table] ?? [];
  for (const [key, value] of url.searchParams) {
    if (value.startsWith('eq.')) rows = rows.filter((r) => String(r[key]) === value.slice(3));
    if (value.startsWith('in.(')) {
      const list = value.slice(4, -1).split(',').map((v) => v.replace(/^"|"$/g, ''));
      rows = rows.filter((r) => list.includes(String(r[key])));
    }
  }
  return Response.json(rows);
}

// Configured Supabase, but CMS_SOURCE not set: the rest of the site keeps its bundled content. The
// settings are read when the module loads, so it is imported once they are in place.
process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://127.0.0.1:54321';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key-that-is-long-enough-to-pass';
delete process.env.CMS_SOURCE;
globalThis.fetch = stubFetch as typeof fetch;
// supabase-js wants a WebSocket constructor before Node 22 (for realtime, which these reads don't use)
globalThis.WebSocket ??= class {} as unknown as typeof WebSocket;
const load = (): Promise<Club> => import('../src/lib/cms/club');

beforeEach(() => {
  failing = false;
  requests.length = 0;
  tables = {
    competitions: [{ id: LEAGUE, slug: 'dislog-basketball-league', sport: 'basketball', name: 'DISLOG Basketball League', short_name: 'DBL', season: '2026-27' }],
    teams: [
      // Marked is_wydad, with neither the TheStatsAPI id nor the usual slug: still the Wydad
      { id: WAC, slug: 'wydad-basket', sport: 'basketball', name: 'Wydad AC', short_name: 'WAC', external_id: null, is_wydad: true, logo_url: null },
      { id: ASS, slug: 'basketball-bb-as-sale', sport: 'basketball', name: 'AS Salé', short_name: 'ASS', external_id: 'bb-as-sale', is_wydad: false, logo_url: null },
      { id: MAS, slug: 'basketball-tm_446779', sport: 'basketball', name: 'MAS Fès', short_name: 'MAS', external_id: 'tm_446779', is_wydad: false, logo_url: null },
    ],
    matches: [
      {
        slug: 'bb-wac-ass-2026-11-30', sport: 'basketball', competition_id: LEAGUE, home_team_id: WAC, away_team_id: ASS, kickoff: '2026-11-30T19:00:00+00:00',
        venue: null, matchday: 8, match_status: 'finished', score_home: 76, score_away: 53, tickets_url: TICKETS, status: 'published',
      },
      {
        slug: 'bb-mas-wac-2026-12-07', sport: 'basketball', competition_id: LEAGUE, home_team_id: MAS, away_team_id: WAC, kickoff: '2026-12-07T19:00:00+00:00',
        venue: 'Salle Hamid El Hazzaz, Fès', matchday: 9, match_status: 'scheduled', score_home: null, score_away: null, tickets_url: null, status: 'published',
      },
    ],
    standings: [
      { competition_id: LEAGUE, team_id: MAS, position: 2, played: 8, won: 7, drawn: 0, lost: 1, points: 15, points_for: 600, points_against: 386, point_diff: null },
      { competition_id: LEAGUE, team_id: WAC, position: 1, played: 8, won: 8, drawn: 0, lost: 0, points: 16, points_for: null, points_against: null, point_diff: 191 },
    ],
  };
});

test('games come from Supabase without CMS_SOURCE, through the cache tag the admin refreshes', async () => {
  const club = await load();
  const { matches, tickets } = await club.getManualFixtures('basketball');
  assert.deepEqual(matches.map((m) => m.id), ['bb-wac-ass-2026-11-30', 'bb-mas-wac-2026-12-07']);
  const [ass, mas] = matches;
  assert.equal(ass.status, 'finished');
  assert.deepEqual([ass.score_home, ass.score_away], [76, 53]);
  assert.equal(ass.competition.id, 'dislog-basketball-league');
  assert.equal(ass.away_team.id, 'bb-as-sale');
  assert.equal(mas.home_team.id, 'tm_446779');
  assert.equal(mas.venue, 'Salle Hamid El Hazzaz, Fès');
  assert.deepEqual(tickets, { 'bb-wac-ass-2026-11-30': TICKETS });
  const read = requests.find((r) => r.table === 'matches');
  assert.equal(read?.query.get('sport'), 'eq.basketball');
  assert.ok(requests.every((r) => r.tags.includes('cms')), 'every read is tagged "cms"');
});

test('a team marked is_wydad is the Wydad, whatever its own ids', async () => {
  const club = await load();
  const { matches } = await club.getManualFixtures('basketball');
  assert.equal(matches[0].home_team.id, 'tm_805667');
  assert.equal(matches[1].away_team.id, 'tm_805667');
  const standings = await club.getBasketballStandings();
  assert.equal(standings[0].team.id, 'tm_805667');
});

test('no published game: the games of lib/basketball.ts', async () => {
  const club = await load();
  tables.matches = [];
  assert.deepEqual(await club.getManualFixtures('basketball'), { matches: BASKETBALL_FIXTURES, tickets: BASKETBALL_TICKETS });
});

test('a failed read: the games and table of lib/basketball.ts', async () => {
  const club = await load();
  failing = true;
  assert.deepEqual(await club.getManualFixtures('basketball'), { matches: BASKETBALL_FIXTURES, tickets: BASKETBALL_TICKETS });
  assert.deepEqual(await club.getBasketballStandings(), BASKETBALL_STANDINGS);
});

test('the standings are those of the DISLOG league, by position, with their difference', async () => {
  const club = await load();
  const rows = await club.getBasketballStandings();
  assert.deepEqual(rows.map((r) => [r.position, r.team.name]), [[1, 'Wydad AC'], [2, 'MAS Fès']]);
  assert.deepEqual(rows.map(standingDiff), [191, 214]);
  assert.deepEqual([rows[0].played, rows[0].won, rows[0].lost, rows[0].points], [8, 8, 0, 16]);
  const read = requests.find((r) => r.table === 'standings');
  assert.equal(read?.query.get('competition_id'), `eq.${LEAGUE}`);
  assert.equal(read?.query.get('order'), 'position.asc');
});

test('no standings row, or no league: the table of lib/basketball.ts', async () => {
  const club = await load();
  tables.standings = [];
  assert.deepEqual(await club.getBasketballStandings(), BASKETBALL_STANDINGS);
  tables.standings = [{ competition_id: LEAGUE, team_id: WAC, position: 1, played: 1, won: 1, drawn: 0, lost: 0, points: 2, points_for: null, points_against: null, point_diff: null }];
  tables.competitions = [];
  assert.deepEqual(await club.getBasketballStandings(), BASKETBALL_STANDINGS);
});
