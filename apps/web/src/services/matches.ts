import type { Match, StandingRow } from '@/types';
import { mockMatches, mockStandings } from '@/lib/mock-data';
import { isWydad } from '@/lib/clubs';
import { completeSeason, getSeasonComplement } from '@/lib/botola-season';
import { currentMatchId } from '@/lib/legacy-match-ids';
import {
  IS_MOCK,
  fetchSeasonMatches,
  getCurrentSeasonId,
  fetchStandings as apiFetchStandings,
  type MappedMatch,
  type MappedStandingRow,
} from '@/lib/football-data';

// ── Mappers (API mapped types → our Zod types) ──

function toMatch(m: MappedMatch): Match {
  return {
    id: m.id,
    competition: {
      id: m.competition.id,
      name: m.competition.name,
      short_name: m.competition.short_name,
      country: m.competition.country,
    },
    home_team: {
      id: m.home_team.id,
      name: m.home_team.name,
      short_name: m.home_team.short_name,
      logo_url: m.home_team.logo_url,
    },
    away_team: {
      id: m.away_team.id,
      name: m.away_team.name,
      short_name: m.away_team.short_name,
      logo_url: m.away_team.logo_url,
    },
    status: m.status,
    kickoff: m.kickoff,
    venue: m.venue,
    matchday: m.matchday,
    score_home: m.score_home,
    score_away: m.score_away,
    minute: m.minute,
    home_coach: m.home_coach,
    away_coach: m.away_coach,
  };
}

function toStandingRow(r: MappedStandingRow): StandingRow {
  return {
    position: r.position,
    team: {
      id: r.team.id,
      name: r.team.name,
      short_name: r.team.short_name,
      logo_url: r.team.logo_url,
    },
    played: r.played,
    won: r.won,
    drawn: r.drawn,
    lost: r.lost,
    goals_for: r.goals_for,
    goals_against: r.goals_against,
    goal_difference: r.goal_difference,
    points: r.points,
    form: r.form,
  };
}

// ── Public API ──
//
// Everything football comes from ONE request: Wydad's games of the current Botola season, cached 12
// hours (TheStatsAPI allows 200 requests a month, see lib/stats-api.ts). If it fails, the games as
// of 1 Dec 2026 are shown (lib/botola-season.ts), never demo data.

/** Wydad's Botola games of the season, oldest first */
async function seasonGames(): Promise<Match[]> {
  const snapshot = await getSeasonComplement();
  try {
    const matches = await fetchSeasonMatches(await getCurrentSeasonId());
    return completeSeason(matches.map(toMatch), snapshot);
  } catch (err) {
    console.warn('[matches] season list unavailable, using the 1 Dec 2026 games:', err instanceof Error ? err.message : err);
    return snapshot;
  }
}

const isOver = (m: Match) => m.status === 'finished';
const isToCome = (m: Match) => m.status === 'scheduled' || m.status === 'live';

/** All published Botola matches for the current season (fixtures + results). */
export async function getMatches(): Promise<Match[]> {
  if (IS_MOCK) return mockMatches;
  return seasonGames();
}

/** A game of the season, with what the season list carries (score, date, teams): no match detail */
export async function getMatchById(requestedId: string): Promise<Match | null> {
  const id = currentMatchId(requestedId);
  if (IS_MOCK) return mockMatches.find((m) => m.id === id) ?? null;
  return (await seasonGames()).find((m) => m.id === id) ?? null;
}

export async function getNextMatch(): Promise<Match | null> {
  if (IS_MOCK) return mockMatches.find((m) => m.status === 'scheduled') ?? null;
  return (await seasonGames()).find(isToCome) ?? null;
}

export async function getLatestResult(): Promise<Match | null> {
  if (IS_MOCK) return mockMatches.find((m) => m.status === 'finished') ?? null;
  return (await seasonGames()).filter(isOver).at(-1) ?? null;
}

/** The latest results and the next games, oldest first (the carousel reads left to right) */
export async function getRecentMatches(limit = 8): Promise<Match[]> {
  if (IS_MOCK) return mockMatches.slice(0, limit);
  const games = await seasonGames();
  const finished = games.filter(isOver);
  // Up to half the slots for the games to come, the rest for the latest results
  const upcoming = games.filter(isToCome).slice(0, Math.max(Math.ceil(limit / 2), limit - finished.length));
  const past = finished.slice(-Math.max(1, limit - upcoming.length));
  return [...past, ...upcoming];
}

/** The Botola table, or nothing when it can't be had (the page then leaves it out) */
export async function getStandings(): Promise<StandingRow[]> {
  if (IS_MOCK) return mockStandings;
  try {
    const standings = await apiFetchStandings();
    return standings.map(toStandingRow);
  } catch (err) {
    console.warn('[matches] standings unavailable:', err instanceof Error ? err.message : err);
    return [];
  }
}

// ── Match context: form + head-to-head ──

export interface MatchContext {
  opponent: Match['home_team'];
  /** Last 5 finished matches before this one, newest first */
  wydadForm: Match[];
  opponentForm: Match[];
  /** Wydad vs this opponent in Botola over the last two seasons, newest first */
  h2h: Match[];
}

/**
 * Built from Wydad's games of the season (TheStatsAPI has no head-to-head or form endpoint, and
 * every other list would cost requests).
 */
export async function getMatchContext(match: Match): Promise<MatchContext> {
  const opponent = isWydad(match.home_team.id) ? match.away_team : match.home_team;
  const before = (m: Match) => m.status === 'finished' && m.id !== match.id && m.kickoff < match.kickoff;
  const newestFirst = (a: Match, b: Match) => b.kickoff.localeCompare(a.kickoff);
  const vsOpponent = (m: Match) => m.home_team.id === opponent.id || m.away_team.id === opponent.id;

  const games = IS_MOCK ? mockMatches : await seasonGames();
  const past = games.filter(before).sort(newestFirst);
  // The opponent's other games and past seasons would cost requests: this season's games only
  return { opponent, wydadForm: past.slice(0, 5), opponentForm: [], h2h: past.filter(vsOpponent) };
}

/** Wydad AC Espoir (U25) matches from the API, oldest first; empty when none are published. */
export async function getEspoirMatches(): Promise<Match[]> {
  // Not requested: the reserve team's games would use the monthly quota (lib/stats-api.ts)
  return [];
}
