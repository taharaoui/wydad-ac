import { clubCrestUrl, clubName, isWydad } from '@/lib/clubs';
import type { Lineup, LineupPlayer, MatchEvent, MatchStats, Position, StatRow } from '@/types';

/**
 * Goal API client (https://api.goal-api.com/v1), the site's only football data source, configured by
 * GOAL_API_KEY alone. Without the key the site shows its demo data.
 *
 * The plan allows 1,000 requests a DAY (x-ratelimit-type: DAILY) for the whole site, local servers
 * and builds included. Only five kinds of request go out, each cached and shared by every page:
 *   - Wydad's fixtures of the current Botola season (one list): every 10 minutes
 *   - the Botola table: every 10 minutes
 *   - the league's details (its current season): every day
 *   - for a match centre, one fixture's details (events, cards, substitutions, statistics,
 *     referee) and its lineups, kept by how the game stands (services/matches matchCentreTtl):
 *     2 minutes while it is played, a week once it is long over, never asked days ahead
 * About 300 requests a day, ~100 more on a match day. Anything else is never requested. Before
 * adding a request here, count it against the day.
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
const DAY = 86400;
/** A match centre's answers are kept at least this long, whatever the caller asks */
export const MIN_MATCH_TTL = 120;

/** How long a request's answer is kept by default, or null when it must not be sent */
export function quotaPolicy(path: string): number | null {
  if (path.startsWith(`/teams/${WYDAD_GOAL_ID}/fixtures?`) && path.includes('from=') && path.includes('to=')) return TEN_MINUTES;
  if (path === `/leagues/${BOTOLA_LEAGUE_ID}/standings`) return TEN_MINUTES;
  if (/^\/fixtures\/[a-z0-9]{20,32}(\/lineups)?$/.test(path)) return TEN_MINUTES;
  if (path === `/leagues/${BOTOLA_LEAGUE_ID}`) return DAY;
  return null;
}

class ApiError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

async function goal<T>(path: string, ttl?: number): Promise<T> {
  if (!API_KEY) throw new ApiError('GOAL_API_KEY is not set');
  const policy = quotaPolicy(path);
  // Callers fall back to what they already have (the season snapshot, or nothing)
  if (policy === null) throw new ApiError(`Not requested, to stay within the daily quota: ${path}`);
  const revalidate = ttl == null ? policy : Math.max(MIN_MATCH_TTL, ttl);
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

// ── Match centre ──

interface GoalEvent {
  id: string;
  time: string;
  type: string;
  homeScorer: string | null;
  homeScorerId?: string | null;
  awayScorer: string | null;
  awayScorerId?: string | null;
  homeAssist?: string | null;
  homeAssistId?: string | null;
  awayAssist?: string | null;
  awayAssistId?: string | null;
  info: string | null;
}
interface GoalCard {
  id?: string;
  time: string;
  card: string;
  homeFault: string | null;
  homePlayerId?: string | null;
  awayFault: string | null;
  awayPlayerId?: string | null;
}
interface GoalSub {
  id: string;
  time: string;
  /** "player off | player on" */
  substitution: string;
  substitutionPlayerId?: string | null;
  team: 'home' | 'away';
}
interface GoalStat {
  type: string;
  home: string;
  away: string;
  half?: string;
}
interface GoalFixtureDetail extends GoalFixture {
  homeTeamSystem: string | null;
  awayTeamSystem: string | null;
  events?: GoalEvent[];
  cards?: GoalCard[];
  substitutions?: GoalSub[];
  statistics?: GoalStat[];
}
interface GoalLineupPlayer {
  playerId: string | null;
  playerKey: string | null;
  lineupPlayer: string;
  lineupNumber: string;
  lineupPosition: string;
  playerPosition?: string | null;
  playerImage?: string | null;
}
interface GoalLineupSide {
  startingLineups: GoalLineupPlayer[];
  substitutes?: GoalLineupPlayer[];
}

export interface MatchCentre {
  /** The fixture as it stands (live score and minute) */
  match: MappedMatch;
  referee: string | null;
  events: MatchEvent[];
  stats: MatchStats | null;
  home_lineup: Lineup | null;
  away_lineup: Lineup | null;
  /** Lineup player id → photo published by Goal API */
  photos: Record<string, string>;
}

/** "45+4" → minute 45, added 4 */
function minuteOf(time: string): { minute: number; added_time?: number } {
  const [m, plus] = String(time).split('+').map((x) => parseInt(x, 10));
  return { minute: Number.isFinite(m) ? m : 0, added_time: Number.isFinite(plus) ? plus : undefined };
}
const byTime = (a: { minute: number; added_time?: number }, b: { minute: number; added_time?: number }) =>
  a.minute - b.minute || (a.added_time ?? 0) - (b.added_time ?? 0);
const pair = (v: string | null | undefined) => (v ?? '').split('|').map((x) => x.trim());

/** Goals, cards and substitutions, in the order they happened; team ids are the site's */
function mapEvents(f: GoalFixtureDetail, homeId: string, awayId: string): MatchEvent[] {
  const events: MatchEvent[] = [];
  for (const e of f.events ?? []) {
    if (!/goal/i.test(e.type)) continue;
    const home = !!e.homeScorer;
    const info = (e.info ?? '').toLowerCase();
    events.push({
      id: e.id,
      type: info.includes('own') ? 'own_goal' : info.includes('penalty') ? 'penalty_scored' : 'goal',
      ...minuteOf(e.time),
      player_name: (home ? e.homeScorer : e.awayScorer) ?? '',
      assist_name: (home ? e.homeAssist : e.awayAssist) || undefined,
      team_id: home ? homeId : awayId,
    });
  }
  (f.cards ?? []).forEach((c, i) => {
    const home = !!c.homeFault;
    events.push({
      id: c.id ?? `card-${i}`,
      type: /red/i.test(c.card) ? 'red_card' : 'yellow_card',
      ...minuteOf(c.time),
      player_name: (home ? c.homeFault : c.awayFault) ?? '',
      team_id: home ? homeId : awayId,
    });
  });
  for (const s of f.substitutions ?? []) {
    const [out, on] = pair(s.substitution);
    events.push({ id: s.id, type: 'substitution', ...minuteOf(s.time), player_name: on ?? '', assist_name: out || undefined, team_id: s.team === 'home' ? homeId : awayId });
  }
  return events.sort(byTime);
}

/** Goal API stat names → the site's stat keys and groups (lib/i18n matches.stat.*) */
const STATS: Record<string, { key: string; group: 'overview' | 'shots' | 'attack' | 'defending' }> = {
  'Ball Possession': { key: 'ball_possession', group: 'overview' },
  Corners: { key: 'corner_kicks', group: 'overview' },
  'Yellow Cards': { key: 'yellow_cards', group: 'overview' },
  'Red Cards': { key: 'red_cards', group: 'overview' },
  'Shots Total': { key: 'total_shots', group: 'shots' },
  'On Target': { key: 'shots_on_target', group: 'shots' },
  'Off Target': { key: 'shots_off_target', group: 'shots' },
  'Shots Blocked': { key: 'blocked_shots', group: 'shots' },
  'Shots Inside Box': { key: 'shots_inside_box', group: 'shots' },
  Attacks: { key: 'attacks', group: 'attack' },
  'Dangerous Attacks': { key: 'dangerous_attacks', group: 'attack' },
  'Free Kick': { key: 'free_kicks', group: 'attack' },
  Offsides: { key: 'offsides', group: 'attack' },
  'Throw In': { key: 'throw_ins', group: 'attack' },
  Fouls: { key: 'fouls', group: 'defending' },
  'Goal Kick': { key: 'goal_kicks', group: 'defending' },
};
/** Counts the feed leaves at 0-0 when it doesn't record them */
const UNRECORDED_AT_ZERO = new Set(['free_kicks', 'throw_ins', 'goal_kicks', 'offsides', 'fouls']);

function mapStats(rows: GoalStat[]): MatchStats | null {
  const groups = new Map<string, StatRow[]>();
  const seen = new Set<string>();
  for (const s of rows) {
    if (s.half && s.half !== 'full') continue;
    const def = STATS[s.type];
    const home = parseFloat(String(s.home).replace('%', ''));
    const away = parseFloat(String(s.away).replace('%', ''));
    // Unknown, empty and repeated rows ("Ball Possession" comes twice, the second empty)
    if (!def || !Number.isFinite(home) || !Number.isFinite(away) || seen.has(def.key)) continue;
    if (home === 0 && away === 0 && UNRECORDED_AT_ZERO.has(def.key)) continue;
    seen.add(def.key);
    groups.set(def.group, [...(groups.get(def.group) ?? []), { key: def.key, home, away, unit: def.key === 'ball_possession' ? 'percent' : 'count' }]);
  }
  const list = ['overview', 'shots', 'attack', 'defending'].filter((g) => groups.has(g)).map((g) => ({ key: g, rows: groups.get(g)! }));
  return list.length ? { groups: list } : null;
}

const POSITION: Record<string, Position> = { goalkeepers: 'goalkeeper', defenders: 'defender', midfielders: 'midfielder', forwards: 'forward' };

/** Position from the player's role, else from his slot in the formation (1 = keeper) */
export function positionOf(role: string | null | undefined, slot: number, formation: string): Position {
  const known = POSITION[(role ?? '').toLowerCase()];
  if (known) return known;
  if (!Number.isFinite(slot)) return 'midfielder';
  if (slot === 1) return 'goalkeeper';
  const lines = formation.split('-').map(Number).filter((n) => n > 0);
  if (lines.length < 2) return slot <= 5 ? 'defender' : slot <= 9 ? 'midfielder' : 'forward';
  let edge = 1;
  for (let i = 0; i < lines.length; i++) {
    edge += lines[i];
    if (slot <= edge) return i === 0 ? 'defender' : i === lines.length - 1 ? 'forward' : 'midfielder';
  }
  return 'forward';
}

/** Initial and surname, as the feed writes players in events ("O. Zemraoui") */
function shortName(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? parts.slice(1).join(' ') : name;
}

/**
 * One side's lineup, with what the events say of each player: goals, assists, cards, and when he
 * came on or off. Players are matched by Goal API's player key, which events, cards and
 * substitutions carry too.
 */
function mapLineup(side: GoalLineupSide, formation: string, f: GoalFixtureDetail, which: 'home' | 'away', photos: Record<string, string>): Lineup {
  const id = (p: GoalLineupPlayer) => p.playerKey ?? p.playerId ?? p.lineupPlayer;
  const stats = new Map<string, Record<string, number>>();
  const add = (key: string | null | undefined, stat: string) => {
    if (!key) return;
    const s = stats.get(key) ?? {};
    s[stat] = (s[stat] ?? 0) + 1;
    stats.set(key, s);
  };
  for (const e of f.events ?? []) {
    if (!/goal/i.test(e.type) || /own/i.test(e.info ?? '')) continue;
    add(which === 'home' ? e.homeScorerId : e.awayScorerId, 'goals');
    add(which === 'home' ? e.homeAssistId : e.awayAssistId, 'assists');
  }
  for (const c of f.cards ?? []) add(which === 'home' ? c.homePlayerId : c.awayPlayerId, /red/i.test(c.card) ? 'red_cards' : 'yellow_cards');
  const off = new Map<string, number>();
  const on = new Map<string, { minute: number; replaced: string }>();
  for (const s of f.substitutions ?? []) {
    if (s.team !== which) continue;
    const [outKey, inKey] = pair(s.substitutionPlayerId);
    const { minute } = minuteOf(s.time);
    if (outKey) off.set(outKey, minute);
    if (inKey) on.set(inKey, { minute, replaced: outKey });
  }
  const finished = /FINISHED/i.test(f.matchStatus);
  const player = (p: GoalLineupPlayer, starter: boolean): LineupPlayer => {
    const key = id(p);
    if (p.playerImage) photos[key] = p.playerImage;
    const out = off.get(key);
    const came = on.get(key);
    const s = stats.get(key);
    return {
      id: key,
      name: p.lineupPlayer,
      short_name: shortName(p.lineupPlayer),
      number: num(p.lineupNumber) ?? 0,
      position: positionOf(p.playerPosition, parseInt(p.lineupPosition, 10), formation),
      is_starter: starter,
      substituted_out: out,
      substituted_in: came?.minute,
      replaced_player_id: came?.replaced || undefined,
      // Only once the game is over: while it is played, minutes would be out of date
      minutes: finished ? (starter ? out ?? 90 : came ? Math.max(1, 90 - came.minute) : 0) : undefined,
      stats: s,
    };
  };
  return {
    formation,
    players: [...side.startingLineups.map((p) => player(p, true)), ...(side.substitutes ?? []).map((p) => player(p, false))],
  };
}

/**
 * A match centre: the fixture's details and lineups, two requests kept `ttl` seconds (at least
 * MIN_MATCH_TTL). Null when the fixture can't be read; lineups null until they are published.
 */
export async function fetchMatchCentre(matchId: string, ttl: number): Promise<MatchCentre | null> {
  if (IS_MOCK || !/^[a-z0-9]{20,32}$/.test(matchId)) return null;
  const [detail, lineups] = await Promise.all([
    goal<{ data: GoalFixtureDetail }>(`/fixtures/${matchId}`, ttl).then((r) => r.data).catch(() => null),
    goal<{ data: { home?: GoalLineupSide; away?: GoalLineupSide } }>(`/fixtures/${matchId}/lineups`, ttl).then((r) => r.data).catch(() => null),
  ]);
  if (!detail) return null;
  const match = mapFixture(detail);
  const photos: Record<string, string> = {};
  const both = lineups?.home?.startingLineups?.length && lineups.away?.startingLineups?.length;
  return {
    match,
    referee: detail.matchReferee?.trim() || null,
    events: mapEvents(detail, match.home_team.id, match.away_team.id),
    stats: mapStats(detail.statistics ?? []),
    home_lineup: both ? mapLineup(lineups!.home!, detail.homeTeamSystem ?? '', detail, 'home', photos) : null,
    away_lineup: both ? mapLineup(lineups!.away!, detail.awayTeamSystem ?? '', detail, 'away', photos) : null,
    photos,
  };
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
