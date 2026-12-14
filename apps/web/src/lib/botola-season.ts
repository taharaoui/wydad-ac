import type { Match } from '@/types';
import { WYDAD_TEAM_ID, isBotola, isWydad } from '@/lib/clubs';
import { SEASON_SCHEDULE } from '@/lib/season-schedule';

/**
 * Wydad's Botola Pro 2026-27 games as TheStatsAPI listed them on 1 Dec 2026: what the site shows
 * when the API can't be reached (or its monthly quota is used up), instead of demo data. The live
 * season list (services/matches) always wins over it.
 */
const COMPETITION = { id: 'comp_30610', name: 'Botola Pro', short_name: 'Botola Pro', country: 'Morocco' };
const WYDAD = { id: WYDAD_TEAM_ID, name: 'Wydad Athletic Club', short_name: 'WAC' };

type Row = [id: string, matchday: number, kickoff: string, score: [home: number, away: number] | null];

/** A game from its row: opponent and side come from the club's programme */
function fromRow([id, matchday, kickoff, score]: Row): Match {
  const entry = SEASON_SCHEDULE.find((e) => e.matchday === matchday)!;
  return {
    id,
    competition: COMPETITION,
    home_team: entry.home ? WYDAD : entry.opponent,
    away_team: entry.home ? entry.opponent : WYDAD,
    status: score ? 'finished' : 'scheduled',
    kickoff,
    matchday,
    score_home: score?.[0] ?? null,
    score_away: score?.[1] ?? null,
    minute: null,
  };
}

/** TheStatsAPI on 1 Dec 2026. Matchday 8 (AS FAR) has no date yet. */
export const SEASON_SNAPSHOT: Match[] = (
  [
    ['mt_982767800', 1, '2026-09-26T20:00:00.000Z', [1, 3]],
    ['mt_735424375', 2, '2026-10-03T18:00:00.000Z', [0, 2]],
    ['mt_982177608', 3, '2026-10-11T20:00:00.000Z', [0, 0]],
    ['mt_371866534', 4, '2026-10-18T20:00:00.000Z', [1, 1]],
    ['mt_468151508', 5, '2026-10-24T18:00:00.000Z', [0, 1]],
    ['mt_890646438', 6, '2026-10-31T18:00:00.000Z', [1, 0]],
    ['mt_982484323', 7, '2026-11-07T16:00:00.000Z', [2, 1]],
    ['mt_029820240', 9, '2026-12-06T16:00:00.000Z', null],
    ['mt_896498953', 10, '2026-12-13T18:00:00.000Z', null],
  ] satisfies Row[] as Row[]
).map(fromRow);

/** The season's games as of 1 Dec 2026 (no request: the live list comes from services/matches) */
export async function getSeasonComplement(): Promise<Match[]> {
  return SEASON_SNAPSHOT;
}

const isWydadBotola = (m: Match) => isBotola(m.competition) && (isWydad(m.home_team.id) || isWydad(m.away_team.id));

/**
 * The main source's games completed with the missing ones, oldest first. The main source wins
 * (live score, its own id); a game it still lists as to come takes the complement's final score.
 */
export function completeSeason(primary: Match[], complement: Match[]): Match[] {
  const byMatchday = new Map(complement.map((m) => [m.matchday, m]));
  const known = new Set<number>();
  const merged = primary.map((m) => {
    if (!isWydadBotola(m) || m.matchday == null) return m;
    const other = byMatchday.get(m.matchday);
    // Same matchday number of another half or season: not this game
    if (!other || other.home_team.id !== m.home_team.id || other.away_team.id !== m.away_team.id) return m;
    if (Math.abs(Date.parse(other.kickoff) - Date.parse(m.kickoff)) > 120 * 86_400_000) return m;
    known.add(m.matchday);
    const late = m.status === 'scheduled' || (m.status === 'finished' && (m.score_home == null || m.score_away == null));
    return late && other.status === 'finished' ? { ...m, status: other.status, score_home: other.score_home, score_away: other.score_away } : m;
  });
  return [...merged, ...complement.filter((m) => !known.has(m.matchday!))].sort((a, b) => a.kickoff.localeCompare(b.kickoff));
}
