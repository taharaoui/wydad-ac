import { clubCrestUrl, clubName, isWydad } from '@/lib/clubs';

/**
 * Goal API client (https://api.goal-api.com/v1), the site's only football data source, configured by
 * GOAL_API_KEY alone. Without the key the site shows its demo data.
 *
 * The plan allows 1,000 requests a DAY (x-ratelimit-type: DAILY) for the whole site, local servers
 * and builds included. Only four kinds of request go out, each cached and shared by every page:
 *   - Wydad's fixtures of the current Botola season (one list): every 10 minutes
 *   - the Botola table: every 10 minutes
 *   - one fixture's details (its referee), for a match page: every 6 hours
 *   - the league's details (its current season): every day
 * About 300 requests a day. Anything else is never requested: pages show what the season list
 * carries. Before adding a request here, count it against the day.
 *
 * Team ids are translated to the ids the site already uses for its clubs (crest files, aliases,
 * the admin's crest ids), so nothing downstream depends on the provider.
 */
const API_KEY = process.env.GOAL_API_KEY;
export const API_BASE = 'https://api.goal-api.com/v1';
/** Botola Pro */
export const BOTOLA_LEAGUE_ID = 'cmr77dw7800g9rx06v6a4zya0';
/** Wydad Athletic Club */
export const WYDAD_GOAL_ID = 'cmr7becmb0ubgrx068u8wmv4q';
/** The site's id for the Botola Pro (lib/clubs isBotola) */
const COMPETITION_ID = 'comp_30610';
/** Wydad AC Espoir (U25): Goal API has no such team; kept as the site's id for it */
export const ESPOIR_TEAM_ID = 'tm_83439338';

export const IS_MOCK = !API_KEY;

/** Goal API team id → the site's club id, for crests, names and highlights */
const TEAM_IDS: Record<string, string> = {
  cmr7becmb0ubgrx068u8wmv4q: 'tm_805667', // Wydad
  cmr7djfq91kufrx06cbhe6u2r: 'tm_327682', // Raja
  cmr7bedj10ujzrx061criu1jg: 'tm_029484', // AS FAR
  cmr7beddb0uivrx06g13tmmde: 'tm_4560072', // RS Berkane
  cmri4p62hczfqlb07cciqm48h: 'tm_446779', // MAS Fès
  cmri4p62jczfslb074yox7kff: 'tm_773999', // Hassania Agadir
  cmri4p62gczfplb072i1nk00o: 'tm_602409', // Kawkab Marrakech
  cmri4p62iczfrlb07sikb5pwc: 'tm_446704', // CODM Meknès
  cmri4p62eczfnlb07pkeppld5: 'tm_1309697', // Ittihad Tanger
  cmri4p62fczfolb0747wmjupa: 'tm_0178775', // Union Touarga
  cmri4p62xczfwlb07e60dqz81: 'tm_551225', // Difaâ El Jadida
  cmri4p62sczfulb07aekju0f2: 'tm_337870', // FUS Rabat
  cmri4p631czfylb07vfk561e3: 'tm_5227823', // Renaissance Zemamra
  cmri4p63nczgelb07oi8yp4so: 'tm_4629780', // Amal Tiznit
  cmtwihhsk5e9mqs07o9zs038t: 'tm_773955', // Moghreb Tétouan
  cmri4p63lczgclb079zs4ytri: 'tm_9816777', // Widad Temara
};
export const siteTeamId = (goalId: string): string => TEAM_IDS[goalId] ?? goalId;

/** True for Wydad's team id (Goal API's, the site's, or the demo data's) */
export function isWydadTeam(teamId: string): boolean {
  return teamId === WYDAD_GOAL_ID || isWydad(teamId);
}

// ── Fetching, within the daily quota ──

const TEN_MINUTES = 600;
const SIX_HOURS = 6 * 3600;
const DAY = 86400;

/** How long a request's answer is kept, or null when it must not be sent */
export function quotaPolicy(path: string): number | null {
  if (path.startsWith(`/teams/${WYDAD_GOAL_ID}/fixtures?`) && path.includes('from=') && path.includes('to=')) return TEN_MINUTES;
  if (path === `/leagues/${BOTOLA_LEAGUE_ID}/standings`) return TEN_MINUTES;
  if (/^\/fixtures\/[a-z0-9]{20,32}$/.test(path)) return SIX_HOURS;
  if (path === `/leagues/${BOTOLA_LEAGUE_ID}`) return DAY;
  return null;
}

class ApiError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

async function goal<T>(path: string): Promise<T> {
  if (!API_KEY) throw new ApiError('GOAL_API_KEY is not set');
  const revalidate = quotaPolicy(path);
  // Callers fall back to what they already have (the season snapshot, or nothing)
  if (revalidate === null) throw new ApiError(`Not requested, to stay within the daily quota: ${path}`);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
      // Shared by every page through Next's data cache
      next: { revalidate, tags: ['goal-api'] },
    });
  } catch (err) {
    throw new ApiError(`Network error on ${path}: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (!res.ok) throw new ApiError(`Goal API ${res.status} on ${path}`, res.status);
  // The club is "Wydad Athletic Club", never "Wydad Casablanca"
  return JSON.parse(clubName(await res.text())) as T;
}

// ── Season ──

/** The season the league is in, as Goal API states it ("2026/2027"); else the one starting this July */
export async function getCurrentSeasonId(): Promise<string> {
  try {
    const league = await goal<{ data: { season?: string } }>(`/leagues/${BOTOLA_LEAGUE_ID}`);
    if (/^\d{4}\/\d{4}$/.test(league.data.season ?? '')) return league.data.season!;
  } catch {
    // fall through
  }
  const now = new Date();
  const start = now.getUTCMonth() >= 6 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
  return `${start}/${start + 1}`;
}

// ── Matches ──

export interface MappedMatch {
  id: string;
  competition: { id: string; name: string; short_name: string; country: string };
  home_team: { id: string; name: string; short_name: string; logo_url?: string };
  away_team: { id: string; name: string; short_name: string; logo_url?: string };
  status: 'scheduled' | 'live' | 'finished' | 'postponed' | 'cancelled';
  kickoff: string;
  venue?: string;
  matchday?: number;
  score_home: number | null;
  score_away: number | null;
  minute: number | null;
  home_coach?: string;
  away_coach?: string;
}

interface GoalFixture {
  id: string;
  leagueId: string;
  leagueName: string;
  leagueYear: string;
  kickoffUtc: string;
  matchStatus: string;
  matchLive: string;
  matchElapsed: string | null;
  homeTeamId: string;
  homeTeamName: string;
  homeTeamScore: string | null;
  awayTeamId: string;
  awayTeamName: string;
  awayTeamScore: string | null;
  matchRound: string | null;
  matchStadium: string | null;
  matchReferee: string | null;
  teamHomeBadge?: string;
  teamAwayBadge?: string;
}

const STATUS: Record<string, MappedMatch['status']> = {
  SCHEDULED: 'scheduled',
  NOT_STARTED: 'scheduled',
  LIVE: 'live',
  IN_PLAY: 'live',
  HALFTIME: 'live',
  HALF_TIME: 'live',
  FINISHED: 'finished',
  POSTPONED: 'postponed',
  CANCELLED: 'cancelled',
  CANCELED: 'cancelled',
};
const num = (v: string | null | undefined) => (v == null || v === '' || Number.isNaN(Number(v)) ? null : Number(v));

function team(goalId: string, name: string, badge?: string): MappedMatch['home_team'] {
  const id = siteTeamId(goalId);
  // Goal API writes "Wydad AC"
  const shown = isWydad(id) ? 'Wydad Athletic Club' : name;
  return { id, name: shown, short_name: isWydad(id) ? 'WAC' : name.slice(0, 3).toUpperCase(), logo_url: clubCrestUrl(id, name) ?? badge };
}

function mapFixture(f: GoalFixture): MappedMatch {
  const status = STATUS[f.matchStatus?.toUpperCase()] ?? (f.matchLive === '1' ? 'live' : 'scheduled');
  // League names come as "Botola Pro" or "Botola Pro - Botola Pro"
  const league = f.leagueName.split(' - ')[0];
  return {
    id: f.id,
    competition: { id: f.leagueId === BOTOLA_LEAGUE_ID ? COMPETITION_ID : f.leagueId, name: league, short_name: league, country: 'Morocco' },
    home_team: team(f.homeTeamId, f.homeTeamName, f.teamHomeBadge),
    away_team: team(f.awayTeamId, f.awayTeamName, f.teamAwayBadge),
    status,
    kickoff: f.kickoffUtc,
    venue: f.matchStadium ?? undefined,
    matchday: num(f.matchRound) ?? undefined,
    score_home: status === 'scheduled' ? null : num(f.homeTeamScore),
    score_away: status === 'scheduled' ? null : num(f.awayTeamScore),
    minute: status === 'live' ? num(f.matchElapsed) : null,
  };
}

/** A Botola season ("2026/2027") runs from July to June */
function seasonWindow(seasonId: string) {
  const start = Number(seasonId.slice(0, 4));
  return { from: `${start}-07-01`, to: `${start + 1}-06-30` };
}

/** Wydad's Botola matches of a season (season = "2026/2027"), in kickoff order */
export async function fetchSeasonMatches(seasonId: string): Promise<MappedMatch[]> {
  const { from, to } = seasonWindow(seasonId);
  const all: GoalFixture[] = [];
  // One page holds a season (≈ 35 games with the cups); more only if the API says so
  for (let offset = 0; offset < 300; offset += 100) {
    const res = await goal<{ data: GoalFixture[]; pagination?: { hasMore?: boolean } }>(
      `/teams/${WYDAD_GOAL_ID}/fixtures?from=${from}&to=${to}&limit=100&offset=${offset}`,
    );
    all.push(...res.data);
    if (!res.pagination?.hasMore) break;
  }
  return all
    .filter((f) => f.leagueId === BOTOLA_LEAGUE_ID && f.leagueYear === seasonId)
    .map(mapFixture)
    .sort((a, b) => a.kickoff.localeCompare(b.kickoff));
}

/** Referee as published with the fixture (e.g. "H. Temsamani"), else null */
export async function fetchMatchReferee(matchId: string): Promise<string | null> {
  if (IS_MOCK || !/^[a-z0-9]{20,32}$/.test(matchId)) return null;
  try {
    const res = await goal<{ data: GoalFixture }>(`/fixtures/${matchId}`);
    return res.data.matchReferee?.trim() || null;
  } catch {
    return null;
  }
}

// ── Standings ──

export interface MappedStandingRow {
  position: number;
  team: { id: string; name: string; short_name: string; logo_url?: string };
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
  form?: ('W' | 'D' | 'L')[];
}

interface GoalStanding {
  teamId: string;
  teamName: string;
  overallLeaguePosition: string;
  overallLeaguePlayed: string;
  overallLeagueW: string;
  overallLeagueD: string;
  overallLeagueL: string;
  overallLeagueGF: string;
  overallLeagueGA: string;
  overallLeaguePTS: string;
  team?: { badge?: string };
}

export async function fetchStandings(): Promise<MappedStandingRow[]> {
  const res = await goal<{ data: GoalStanding[] }>(`/leagues/${BOTOLA_LEAGUE_ID}/standings`);
  return res.data
    .map((r) => {
      const gf = num(r.overallLeagueGF) ?? 0;
      const ga = num(r.overallLeagueGA) ?? 0;
      return {
        position: num(r.overallLeaguePosition) ?? 0,
        team: team(r.teamId, r.teamName, r.team?.badge),
        played: num(r.overallLeaguePlayed) ?? 0,
        won: num(r.overallLeagueW) ?? 0,
        drawn: num(r.overallLeagueD) ?? 0,
        lost: num(r.overallLeagueL) ?? 0,
        goals_for: gf,
        goals_against: ga,
        goal_difference: gf - ga,
        points: num(r.overallLeaguePTS) ?? 0,
      };
    })
    .sort((a, b) => a.position - b.position);
}
