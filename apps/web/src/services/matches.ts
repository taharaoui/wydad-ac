import type { Match, StandingRow } from '@/types';
import { mockMatches, mockStandings } from '@/lib/mock-data';
import { isWydad } from '@/lib/clubs';
import { completeSeason, getSeasonComplement } from '@/lib/botola-season';
import { currentMatchId } from '@/lib/legacy-match-ids';
import {
  IS_MOCK,
  fetchMatchCentre,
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
// Everything football comes from ONE request: Wydad's games of the current Botola season, cached 10
// minutes (Goal API allows 1,000 requests a day, see lib/goal-api.ts). If it fails, the games as
// of 17 Dec 2026 are shown (lib/botola-season.ts), never demo data.

/** Wydad's Botola games of the season, oldest first */
async function seasonGames(): Promise<Match[]> {
  const snapshot = await getSeasonComplement();
  try {
    const matches = await fetchSeasonMatches(await getCurrentSeasonId());
    return completeSeason(matches.map(toMatch), snapshot);
  } catch (err) {
    console.warn('[matches] season list unavailable, using the 17 Dec 2026 games:', err instanceof Error ? err.message : err);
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

// ── Match centre ──

const HOUR = 3_600_000;

/**
 * How long a match centre's Goal API answers are kept, or null when they aren't worth a request:
 * 10 minutes in the two hours before kick-off (lineups come out), 2 minutes while the game is
 * played, an hour for two days after (the feed completes its data), then a week.
 */
export function matchCentreTtl(m: Pick<Match, 'kickoff' | 'status'>, now = Date.now()): number | null {
  const ko = Date.parse(m.kickoff);
  if (m.status === 'postponed' || m.status === 'cancelled') return null;
  if (m.status === 'live' || (now >= ko && now < ko + 2.5 * HOUR)) return 120;
  if (m.status === 'finished' || now >= ko) return now - ko < 48 * HOUR ? 3600 : 7 * 86400;
  return ko - now <= 2 * HOUR ? 600 : null;
}

export interface MatchCentreData {
  match: Match;
  referee: string | null;
  /** Lineup player id → photo published by the feed */
  photos: Record<string, string>;
}

/**
 * A game of the season with its match centre: events, statistics and lineups from Goal API, and
 * the live score when it is fresher than the season list's. The game alone when the feed has
 * nothing (yet) or can't be reached.
 */
export async function getMatchCentre(requestedId: string): Promise<MatchCentreData | null> {
  const match = await getMatchById(requestedId);
  if (!match) return null;
  const ttl = IS_MOCK ? null : matchCentreTtl(match);
  const centre = ttl == null ? null : await fetchMatchCentre(match.id, ttl).catch(() => null);
  if (!centre) return { match, referee: null, photos: {} };
  const live = centre.match;
  return {
    match: {
      ...match,
      // The fixture is read more often than the season list during a game
      status: live.status,
      score_home: live.score_home ?? match.score_home,
      score_away: live.score_away ?? match.score_away,
      minute: live.minute,
      venue: match.venue ?? live.venue,
      events: centre.events.length ? centre.events : undefined,
      stats: centre.stats ?? undefined,
      home_lineup: centre.home_lineup ?? undefined,
      away_lineup: centre.away_lineup ?? undefined,
    },
    referee: centre.referee,
    photos: centre.photos,
  };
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
 * Built from Wydad's games of the season (the other lists would cost requests
 * from the daily quota).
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
  // Goal API has no Wydad Espoir (U25) team
  return [];
}
