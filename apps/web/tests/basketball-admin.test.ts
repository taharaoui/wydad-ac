// Basketball managed from the admin: server-side validation of games, teams and standings rows, the
// standings difference, the winner of a result and the games the home calendar shows
// (run: npm run test:unit)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Match } from '../src/types';
import { validateForm } from '../src/lib/admin/validate';
import { getResource } from '../src/lib/admin/resources';
import { formatDiff, standingDiff } from '../src/lib/basketball';
import { winnerSide } from '../src/lib/match-result';
import { forHomeCalendar, homeFixtureItems } from '../src/lib/cms/club';

const form = (entries: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) f.set(k, v);
  return f;
};
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

// ── Games ──

const matches = getResource('matches')!;
const game = (extra: Record<string, string> = {}) =>
  form({
    slug: 'bb-wac-ass-2026-11-30',
    sport: 'basketball',
    competition_id: uuid(1),
    home_team_id: uuid(2),
    away_team_id: uuid(3),
    kickoff: '2026-11-30T12:00:00.000Z',
    match_status: 'finished',
    status: 'published',
    ...extra,
  });

test('a finished game needs both scores, with a message saying so', () => {
  const none = validateForm(matches, game());
  assert.deepEqual(Object.keys(none.errors).sort(), ['score_away', 'score_home']);
  assert.match(none.message ?? '', /terminé.*score/i);

  const one = validateForm(matches, game({ score_home: '76' }));
  assert.deepEqual(Object.keys(one.errors), ['score_away']);

  const both = validateForm(matches, game({ score_home: '76', score_away: '53' }));
  assert.deepEqual(both.errors, {});
  assert.equal(both.message, undefined);
  assert.equal(both.row.score_home, 76);
  assert.equal(both.row.score_away, 53);
});

test('a past game can be entered as finished; scheduled or postponed games need no score', () => {
  const past = validateForm(matches, game({ kickoff: '2026-10-11T12:00:00.000Z', score_home: '94', score_away: '48' }));
  assert.deepEqual(past.errors, {});
  assert.equal(past.row.kickoff, '2026-10-11T12:00:00.000Z');
  for (const match_status of ['scheduled', 'postponed', 'cancelled']) assert.deepEqual(validateForm(matches, game({ match_status })).errors, {}, match_status);
  // 0 is a score, not an empty field
  assert.deepEqual(validateForm(matches, game({ score_home: '0', score_away: '20' })).errors, {});
});

test('the date field says the time is the admin device’s and that 12:00 stands for an unknown time', () => {
  const help = matches.fields.find((f) => f.name === 'kickoff')?.help ?? '';
  assert.match(help, /appareil/);
  assert.match(help, /12:00/);
});

// ── Teams ──

test('a team’s crest id may be a TheStatsAPI id (tm_…) or a basketball id (bb-…)', () => {
  const teams = getResource('teams')!;
  const team = (external_id: string) => validateForm(teams, form({ name: 'AS Salé', slug: 'basketball-bb-as-sale', sport: 'basketball', external_id })).errors;
  for (const ok of ['tm_805667', 'bb-as-sale', 'bb-ase', 'bb-alliance-casablanca', '']) assert.deepEqual(team(ok), {}, ok);
  for (const bad of ['as-sale', 'bb-', 'bb_as_sale', 'tm_abc', 'BB-AS-SALE', 'bb-as-sale-']) assert.ok(team(bad).external_id, bad);
});

test('team slugs from the seed and the migration validate (basketball-tm_805667, basketball-bb-as-sale)', () => {
  const teams = getResource('teams')!;
  const slugError = (slug: string) => validateForm(teams, form({ name: 'Wydad AC', slug, sport: 'basketball' })).errors.slug;
  for (const ok of ['basketball-tm_805667', 'basketball-bb-as-sale', 'wydad-ac-espoirs-u23', 'fus']) assert.equal(slugError(ok), undefined, ok);
  for (const bad of ['Basketball-WAC', 'basketball--wac', '-wac', 'wac_', 'wac ac']) assert.ok(slugError(bad), bad);
});

// ── Standings ──

const standings = getResource('standings')!;
const line = (extra: Record<string, string> = {}) =>
  form({ competition_id: uuid(1), team_id: uuid(2), position: '1', points: '16', played: '8', won: '8', lost: '0', ...extra });

test('a standings row takes a signed difference; "drawn" left empty is 0', () => {
  const { row, errors } = validateForm(standings, line({ point_diff: '-91' }));
  assert.deepEqual(errors, {});
  assert.equal(row.point_diff, -91);
  assert.equal(row.drawn, 0);
  assert.equal(row.points_for, null);
  assert.equal(row.points_against, null);
  assert.equal(validateForm(standings, line()).row.point_diff, null);
});

test('played, won and lost are required and must add up', () => {
  const missing = validateForm(standings, form({ competition_id: uuid(1), team_id: uuid(2), position: '1', points: '16' })).errors;
  assert.ok(missing.played && missing.won && missing.lost);
  assert.ok(validateForm(standings, line({ played: '7' })).errors.played);
  assert.deepEqual(validateForm(standings, line({ played: '9', drawn: '1' })).errors, {});
});

test('difference: the one entered, else scored − conceded when both are known, else "—"', () => {
  assert.equal(standingDiff({ point_diff: 191 }), 191);
  assert.equal(standingDiff({ point_diff: 0, points_for: 600, points_against: 500 }), 0);
  assert.equal(standingDiff({ points_for: 600, points_against: 509 }), 91);
  assert.equal(standingDiff({ points_for: 600 }), null);
  assert.equal(standingDiff({}), null);
  assert.equal(formatDiff(191), '+191');
  assert.equal(formatDiff(-91), '-91');
  assert.equal(formatDiff(0), '0');
  assert.equal(formatDiff(null), '—');
});

// ── Results on the home calendar ──

const WAC = { id: 'tm_805667', name: 'Wydad AC', short_name: 'WAC' };
const bb = (id: string, kickoff: string, status: Match['status'], score?: [number, number]): Match => ({
  id,
  sport: 'basketball',
  competition: { id: 'dislog-basketball-league', name: 'DISLOG Basketball League', short_name: 'DBL', country: 'Morocco' },
  home_team: WAC,
  away_team: { id: `bb-${id}`, name: id, short_name: id.toUpperCase() },
  status,
  kickoff,
  score_home: score?.[0] ?? null,
  score_away: score?.[1] ?? null,
  minute: null,
});

test('the winner of a finished game, none before the end or on a missing score', () => {
  assert.equal(winnerSide(bb('a', '2026-11-30T19:00:00Z', 'finished', [76, 53])), 'home');
  assert.equal(winnerSide(bb('b', '2026-11-23T12:00:00Z', 'finished', [63, 74])), 'away');
  assert.equal(winnerSide(bb('c', '2026-12-07T19:00:00Z', 'scheduled')), null);
  assert.equal(winnerSide(bb('d', '2026-12-07T19:00:00Z', 'live', [40, 30])), null);
  assert.equal(winnerSide({ status: 'finished', score_home: 70, score_away: null }), null);
});

const NOW = new Date('2026-11-30T21:30:00Z');

test('the home calendar always shows the last three basketball results, however old', () => {
  const games = [
    bb('oct11', '2026-10-11T12:00:00Z', 'finished', [94, 48]),
    bb('oct18', '2026-10-18T12:00:00Z', 'finished', [66, 56]),
    bb('oct26', '2026-10-26T19:00:00Z', 'finished', [61, 51]),
    bb('nov02', '2026-11-02T12:00:00Z', 'finished', [67, 36]),
    bb('nov08', '2026-11-08T12:00:00Z', 'finished', [76, 39]),
    bb('dec07', '2026-12-07T19:00:00Z', 'scheduled'),
  ];
  assert.deepEqual(forHomeCalendar(games, NOW).map((m) => m.id).sort(), ['dec07', 'nov02', 'nov08', 'oct26']);
  // Results of the last two weeks stay too, beyond three
  const busy = [
    bb('nov18', '2026-11-18T12:00:00Z', 'finished', [70, 60]),
    bb('nov20', '2026-11-20T12:00:00Z', 'finished', [70, 60]),
    bb('nov25', '2026-11-25T12:00:00Z', 'finished', [70, 60]),
    bb('nov28', '2026-11-28T12:00:00Z', 'finished', [70, 60]),
  ];
  assert.equal(forHomeCalendar(busy, NOW).length, 4);
});

test('home calendar cards: oldest first, football and basketball together, no ticket link once a game is over', () => {
  const football: Match[] = [{ ...bb('fb-next', '2026-12-02T20:00:00Z', 'scheduled'), sport: 'football' }];
  const basketball = {
    matches: [bb('ass', '2026-11-30T19:00:00Z', 'finished', [76, 53]), bb('next', '2026-12-07T19:00:00Z', 'scheduled'), bb('kacm', '2026-11-23T12:00:00Z', 'finished', [74, 63])],
    tickets: { ass: 'https://wydad.ticketing.ma/event/390/WAC-vs-ASS', next: 'https://wydad.ticketing.ma/event/400/WAC-vs-MAS' },
  };
  const items = homeFixtureItems(football, basketball, NOW);
  assert.deepEqual(items.map((i) => i.match.id), ['kacm', 'ass', 'fb-next', 'next']);
  assert.equal(items.find((i) => i.match.id === 'ass')?.ticketsUrl, undefined);
  assert.equal(items.find((i) => i.match.id === 'next')?.ticketsUrl, basketball.tickets.next);
  // With no football at all, the basketball cards are still there
  assert.equal(homeFixtureItems([], basketball, NOW).length, 3);
});

// ── Season programme ──

test('the programme finds each game by matchday, or by opponent and side when it has no matchday', async () => {
  const { scheduleMatch } = await import('../src/lib/season-schedule');
  const { BASKETBALL_PROGRAMME } = await import('../src/lib/basketball');
  assert.equal(BASKETBALL_PROGRAMME.length, 11);
  const j8 = BASKETBALL_PROGRAMME.find((e) => e.matchday === 8)!;
  const ass = { ...bb('ass', '2026-11-30T19:00:00Z', 'finished', [76, 53]), away_team: { id: 'bb-as-sale', name: 'AS Salé', short_name: 'ASS' } };
  // Entered in the admin without a matchday: found by opponent at home
  assert.equal(scheduleMatch(j8, [ass])?.id, 'ass');
  // The same opponent away is another game
  const away = { ...ass, id: 'away', home_team: ass.away_team, away_team: ass.home_team };
  assert.equal(scheduleMatch(j8, [away]), undefined);
  // With a matchday, the number decides
  assert.equal(scheduleMatch(j8, [{ ...ass, matchday: 3 }]), undefined);
  assert.equal(scheduleMatch(j8, [{ ...ass, matchday: 8 }])?.id, 'ass');
});
