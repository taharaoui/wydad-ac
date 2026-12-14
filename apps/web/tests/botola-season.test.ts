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

test('the 1 Dec 2026 games cost no request (the live list comes from the season request)', async () => {
  process.env.STATS_API_KEY = 'k';
  let calls = 0;
  globalThis.fetch = (async () => {
    calls++;
    return Response.json({ data: [] });
  }) as typeof fetch;
  assert.equal(await getSeasonComplement(), SEASON_SNAPSHOT);
  assert.equal(calls, 0);
});

test('ids Goal API gave to other matches lead to the Wydad game', () => {
  assert.equal(currentMatchId('cmvgff319ojujnv07n48jhibs'), 'mt_468151508');
  assert.equal(currentMatchId('mt_982767800'), 'cmtwihhyf5ec6qs07aa74zwqo');
  assert.deepEqual(matchIds('mt_371866534'), ['mt_371866534', 'cmuuzodrtu4noti07roj377su']);
  // No redirect loop
  for (const id of Object.values(LEGACY_MATCH_IDS)) assert.equal(currentMatchId(id), id);
});
