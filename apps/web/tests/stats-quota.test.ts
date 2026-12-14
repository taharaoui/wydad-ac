import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quotaPolicy } from '../src/lib/stats-api';

// TheStatsAPI allows 200 requests a month for the whole site: only three kinds of request may go out
const HALF_DAY = 12 * 3600;
const WEEK = 7 * 86400;

test("Wydad's season list and the Botola table are refreshed twice a day", () => {
  assert.equal(quotaPolicy('/football/matches?team_id=tm_805667&season_id=sn_1&per_page=100&page=1&sort=utc_date'), HALF_DAY);
  assert.equal(quotaPolicy('/football/competitions/comp_30610/seasons/sn_1/standings'), HALF_DAY);
});

test("a competition's details are kept a week", () => {
  assert.equal(quotaPolicy('/football/competitions/comp_30610'), WEEK);
  assert.equal(quotaPolicy('/football/competitions/comp_999'), WEEK);
});

test('nothing else is requested', () => {
  for (const path of [
    '/football/matches?team_id=tm_805667&per_page=8&sort=-utc_date&status=finished',
    '/football/matches?team_id=tm_83439338&season_id=sn_1',
    '/football/matches?team_id=tm_1&per_page=10',
    '/football/matches/mt_1',
    '/football/matches/mt_1/timeline',
    '/football/matches/mt_1/stats',
    '/football/matches/mt_1/lineups',
    '/football/matches/mt_1/player-stats',
    '/football/matches/mt_1/referee',
    '/football/competitions/comp_30610/seasons',
    '/football/competitions/comp_999/seasons/sn_1/standings',
    '/football/teams/tm_805667/players',
    '/football/players/pl_1',
    '/football/teams/tm_805667/stats?season_id=sn_1',
  ]) {
    assert.equal(quotaPolicy(path), null, path);
  }
});
