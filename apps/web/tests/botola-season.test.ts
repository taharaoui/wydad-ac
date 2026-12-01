// Botola games the main source has dropped, completed from TheStatsAPI (run: npm run test:unit)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SEASON_SNAPSHOT, completeSeason, getSeasonComplement } from '../src/lib/botola-season';
import { LEGACY_MATCH_IDS, currentMatchId, matchIds } from '../src/lib/legacy-match-ids';
import type { Match } from '../src/types';

const md = (n: number) => SEASON_SNAPSHOT.find((m) => m.matchday === n)!;
const goal = (n: number, over: Partial<Match> = {}): Match => ({ ...md(n), id: `goal${n}`, ...over });

test('the snapshot is Wydad’s record: 3 wins, 2 draws, 2 losses, 11 points', () => {
  const pts = SEASON_SNAPSHOT.filter((m) => m.status === 'finished').map((m) => {
    const [us, them] = m.home_team.id === 'tm_805667' ? [m.score_home!, m.score_away!] : [m.score_away!, m.score_home!];
    return us > them ? 3 : us === them ? 1 : 0;
  });
  assert.equal(pts.length, 7);
  assert.equal(pts.reduce((a: number, b) => a + b, 0), 11);
});

test('missing games are added, the main source keeps its own', () => {
  const merged = completeSeason([goal(1), goal(9), goal(10)], SEASON_SNAPSHOT);
  assert.deepEqual(merged.map((m) => m.matchday), [1, 2, 3, 4, 5, 6, 7, 9, 10]);
  assert.deepEqual([merged[0].id, merged[1].id, merged[7].id], ['goal1', 'mt_735424375', 'goal9']);
});

test('a game still "to come" takes the final score; a live one is left alone', () => {
  const late = completeSeason([goal(7, { status: 'scheduled', score_home: null, score_away: null })], SEASON_SNAPSHOT).find((m) => m.id === 'goal7')!;
  assert.deepEqual([late.status, late.score_home, late.score_away], ['finished', 2, 1]);
  const live = completeSeason([goal(7, { status: 'live', score_home: 1, score_away: 0 })], SEASON_SNAPSHOT).find((m) => m.id === 'goal7')!;
  assert.deepEqual([live.status, live.score_home], ['live', 1]);
});

test('last season’s game with the same matchday is not the same game', () => {
  const old = goal(3, { id: 'old', kickoff: '2025-10-11T20:00:00.000Z' });
  const merged = completeSeason([old], SEASON_SNAPSHOT);
  assert.equal(merged.filter((m) => m.matchday === 3).length, 2);
});

test('one request, cached 12 hours (200 a month); on failure the snapshot', async () => {
  process.env.STATS_API_KEY = 'k';
  const calls: RequestInit[] = [];
  const row = (id: string, matchday: number, home: string, away: string, status: string, score: unknown) => ({ id, matchday, status, score, utc_date: '2026-12-06T16:00:00Z', competition_id: 'comp_30610', home_team: { id: home }, away_team: { id: away } });
  globalThis.fetch = (async (_u: string, init: RequestInit) => {
    calls.push(init);
    return Response.json({ data: [row('a', 9, 'tm_5227823', 'tm_805667', 'finished', { home: 0, away: 2 }), row('b', 9, 'tm_1', 'tm_805667', 'finished', { home: 9, away: 9 })] });
  }) as typeof fetch;
  const games = await getSeasonComplement();
  assert.deepEqual(games.map((g) => [g.id, g.score_home, g.score_away]), [['a', 0, 2]]);
  assert.equal(calls.length, 1);
  assert.equal((calls[0] as { next?: { revalidate: number } }).next?.revalidate, 43200);
  globalThis.fetch = (async () => Response.json({ error: {} }, { status: 403 })) as typeof fetch;
  assert.equal(await getSeasonComplement(), SEASON_SNAPSHOT);
});

test('ids Goal API gave to other matches lead to the Wydad game', () => {
  assert.equal(currentMatchId('cmvgff319ojujnv07n48jhibs'), 'mt_468151508');
  assert.equal(currentMatchId('mt_982767800'), 'cmtwihhyf5ec6qs07aa74zwqo');
  assert.deepEqual(matchIds('mt_371866534'), ['mt_371866534', 'cmuuzodrtu4noti07roj377su']);
  // No redirect loop
  for (const id of Object.values(LEGACY_MATCH_IDS)) assert.equal(currentMatchId(id), id);
});
