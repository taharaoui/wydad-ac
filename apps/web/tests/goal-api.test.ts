import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.GOAL_API_KEY = 'test-key';
const WYDAD = 'cmr7becmb0ubgrx068u8wmv4q';

const fixture = (id: string, kickoff: string, leagueYear = '2026/2027') => ({
  id, leagueId: 'cmr77dw7800g9rx06v6a4zya0', leagueName: 'Botola Pro', leagueYear, kickoffUtc: kickoff, matchStatus: 'FINISHED', matchLive: '0',
  matchElapsed: null, homeTeamId: WYDAD, homeTeamName: 'Wydad AC', homeTeamScore: '1', awayTeamId: 'x', awayTeamName: 'Opponent', awayTeamScore: '0',
  homeTeamSystem: null, awayTeamSystem: null, matchRound: '1', matchStadium: null, matchReferee: null,
});

/** Fake Goal API: the league says 2026/2027; Wydad's season window holds 150 fixtures over two pages */
function fakeApi(calls: string[]) {
  return (async (input: string | URL) => {
    const url = new URL(String(input));
    calls.push(url.pathname + url.search);
    if (url.pathname.endsWith('/leagues/cmr77dw7800g9rx06v6a4zya0')) return Response.json({ data: { season: '2026/2027' } });
    const offset = Number(url.searchParams.get('offset') ?? 0);
    const season = Array.from({ length: 150 }, (_, i) => fixture(`f${i}`, new Date(Date.UTC(2026, 8, 1) + i * 3_600_000).toISOString()));
    return Response.json({ data: season.slice(offset, offset + 100), pagination: { total: 150, hasMore: offset + 100 < 150 } });
  }) as typeof fetch;
}

test('the season is read by date window, every page of it (not the 100 latest fixtures since 2021)', async () => {
  const calls: string[] = [];
  globalThis.fetch = fakeApi(calls);
  const goal = await import('../src/lib/goal-api');
  assert.equal(await goal.getCurrentSeasonId(), '2026/2027');
  const matches = await goal.fetchSeasonMatches('2026/2027');
  assert.equal(matches.length, 150);
  const pages = calls.filter((c) => c.includes('/fixtures'));
  assert.deepEqual(pages, [
    `/v1/teams/${WYDAD}/fixtures?limit=100&from=2026-07-01&to=2027-06-30&offset=0`,
    `/v1/teams/${WYDAD}/fixtures?limit=100&from=2026-07-01&to=2027-06-30&offset=100`,
  ]);
  assert.deepEqual(await goal.getSeasonIds(2), ['2026/2027', '2025/2026']);
});
