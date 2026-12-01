import type { Match } from '@/types';
import { WYDAD_TEAM_ID, isBotola, isWydad } from '@/lib/clubs';
import { SEASON_SCHEDULE } from '@/lib/season-schedule';

/**
 * Wydad's Botola Pro 2026-27 games from TheStatsAPI, completing the main data source (Goal API),
 * which has dropped matchdays 2 to 7.
 *
 * TheStatsAPI's plan allows 200 requests a MONTH: this is the only request made to it, cached 12
 * hours and shared by every page (about 60 a month). Never call it from anything that refreshes
 * more often. If it fails, the games as of 1 Dec 2026 below are used.
 */
const REVALIDATE = 12 * 3600;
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

interface ApiGame {
  id: string;
  status: string;
  utc_date: string;
  matchday?: number;
  competition_id?: string;
  score?: { home: number | null; away: number | null };
  home_team: { id: string };
  away_team: { id: string };
}

/** The season's games from TheStatsAPI, or the snapshot above */
export async function getSeasonComplement(): Promise<Match[]> {
  const key = process.env.STATS_API_KEY;
  if (!key) return SEASON_SNAPSHOT;
  const base = process.env.STATS_API_BASE_URL || 'https://api.thestatsapi.com/api';
  try {
    const res = await fetch(`${base}/football/matches?team_id=${WYDAD_TEAM_ID}&date_from=2026-08-01&date_to=2027-07-31&per_page=100`, {
      headers: { Authorization: `Bearer ${key}` },
      next: { revalidate: REVALIDATE, tags: ['botola-season'] },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { data } = (await res.json()) as { data: ApiGame[] };
    const games = data.flatMap((g): Match[] => {
      const entry = SEASON_SCHEDULE.find((e) => e.matchday === g.matchday);
      // Only the programme's own games: same opponent, same side
      const opponent = entry?.home ? g.away_team.id : g.home_team.id;
      if (!entry || opponent !== entry.opponent.id || g.competition_id !== COMPETITION.id) return [];
      const score = g.status === 'finished' && g.score?.home != null && g.score.away != null ? ([g.score.home, g.score.away] as [number, number]) : null;
      if (g.status === 'finished' && !score) return [];
      if (g.status !== 'finished' && g.status !== 'scheduled') return [];
      return [fromRow([g.id, entry.matchday, g.utc_date, score])];
    });
    if (games.length === 0) throw new Error('no game of the season');
    return games;
  } catch (err) {
    console.warn('[botola-season] TheStatsAPI unavailable, using the 1 Dec 2026 games:', err instanceof Error ? err.message : err);
    return SEASON_SNAPSHOT;
  }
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
