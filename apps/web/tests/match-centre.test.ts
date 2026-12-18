import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchCentreTtl } from '../src/services/matches';
import { positionOf } from '../src/lib/goal-api';
import { buildMatchSummary } from '../src/lib/match-summary';
import { SEASON_SNAPSHOT } from '../src/lib/botola-season';

const KO = Date.parse('2026-12-24T18:00:00.000Z');
const H = 3_600_000;

test('a match centre is read often while played, rarely once long over, never days ahead', () => {
  const at = (status: 'scheduled' | 'live' | 'finished', now: number) => matchCentreTtl({ kickoff: new Date(KO).toISOString(), status }, now);
  assert.equal(at('scheduled', KO - 3 * 24 * H), null);
  assert.equal(at('scheduled', KO - H), 600);
  assert.equal(at('scheduled', KO + 10 * 60_000), 120);
  assert.equal(at('live', KO + 3 * H), 120);
  assert.equal(at('finished', KO + 5 * H), 3600);
  assert.equal(at('finished', KO + 5 * 24 * H), 7 * 86400);
});

test('positions come from the role, else the slot in the formation', () => {
  assert.equal(positionOf('Goalkeepers', 1, '4-2-3-1'), 'goalkeeper');
  assert.equal(positionOf(null, 8, '4-2-3-1'), 'midfielder');
  assert.equal(positionOf(null, 11, '4-2-3-1'), 'forward');
  assert.equal(positionOf(null, 3, '4-2-3-1'), 'defender');
});

test('the summary follows the timeline: minutes, assists, a second yellow shown as red', () => {
  const md9 = SEASON_SNAPSHOT.find((m) => m.matchday === 9)!;
  const away = md9.away_team.id;
  const home = md9.home_team.id;
  const s = buildMatchSummary({
    ...md9,
    events: [
      { id: '1', type: 'goal', minute: 3, player_name: 'O. Zemraoui', assist_name: 'S. Ganvoula', team_id: away },
      { id: '2', type: 'yellow_card', minute: 36, player_name: 'S. Moussaddaq', team_id: away },
      { id: '3', type: 'red_card', minute: 56, player_name: 'S. Moussaddaq', team_id: away },
      { id: '4', type: 'substitution', minute: 46, player_name: 'A. El Ghanouj', assist_name: 'Z. Ajoughlal', team_id: home },
    ],
  });
  assert.deepEqual(s.goals, [{ side: 'away', player: 'O. Zemraoui', count: 1, assists: ['S. Ganvoula'], minute: 3, penalty: false }]);
  assert.deepEqual(s.cards, [{ side: 'away', player: 'S. Moussaddaq', color: 'red' }]);
  assert.deepEqual(s.subs, [{ side: 'home', playerIn: 'A. El Ghanouj', playerOut: 'Z. Ajoughlal', minute: 46 }]);
});
