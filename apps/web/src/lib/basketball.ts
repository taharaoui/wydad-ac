import type { Match } from '@/types';
import type { ScheduleEntry } from '@/lib/season-schedule';

/**
 * Wydad basketball fixtures. No data feed covers the basketball league yet, so fixtures are
 * entered here as the club announces them. Crests reuse the clubs' football ids.
 */
export const DISLOG_LEAGUE = {
  id: 'dislog-basketball-league',
  name: 'DISLOG Basketball League',
  short_name: 'DBL',
  country: 'Morocco',
};

/** Where Wydad plays its home games; the page shows it translated */
export const HOME_VENUE = 'Salle du complexe sportif Mohammed V, Casablanca';

/** The league's logo (500 × 666), shown on the cards of its games */
export const DISLOG_LOGO = { src: '/competitions/dislog-basketball-league.svg', width: 500, height: 666 };

/** A DISLOG Basketball League game: bundled fixtures and CMS rows share the competition's slug as id */
export const isDislog = (competition: Pick<Match['competition'], 'id'>) => competition.id === DISLOG_LEAGUE.id;

/** Ticket pages (the club's platform wydad.ticketing.ma, or webook.com), by fixture id, for games to come */
export const BASKETBALL_TICKETS: Record<string, string> = {};

const WAC = { id: 'tm_805667', name: 'Wydad AC', short_name: 'WAC' };
const CLUB = {
  fus: { id: 'tm_337870', name: 'FUS Rabat', short_name: 'FUS' },
  ass: { id: 'bb-as-sale', name: 'AS Salé', short_name: 'ASS' },
  irt: { id: 'tm_1309697', name: 'Ittihad Tanger', short_name: 'IRT' },
  kacm: { id: 'tm_602409', name: 'Kawkab Marrakech', short_name: 'KACM' },
  asc: { id: 'bb-alliance-casablanca', name: 'Alliance Sportive Casablanca', short_name: 'ASC' },
  rsb: { id: 'tm_4560072', name: 'RS Berkane', short_name: 'RSB' },
  ase: { id: 'bb-ase', name: 'Amal Essaouira', short_name: 'ASE' },
  mtb: { id: 'bb-majd-tanja', name: 'Majd Tanger', short_name: 'MTB' },
};

/**
 * A Wydad result. Without a known tip-off time the kickoff is 12:00 UTC: results show their date
 * only, and noon keeps that date the same in every visitor's time zone.
 */
const result = (id: string, kickoff: string, home: Match['home_team'], away: Match['away_team'], [score_home, score_away]: [number, number], extra: Partial<Match> = {}): Match => ({
  id,
  sport: 'basketball',
  competition: DISLOG_LEAGUE,
  home_team: home,
  away_team: away,
  status: 'finished',
  kickoff,
  score_home,
  score_away,
  minute: null,
  ...extra,
});

// Wydad's 2026-27 results, from Sofascore (Division Excellence 26/27) on 30 Nov 2026, home team first;
// matchdays from the club's season programme
export const BASKETBALL_FIXTURES: Match[] = [
  result('bb-wac-ase-2026-10-11', '2026-10-11T12:00:00Z', WAC, CLUB.ase, [94, 48], { matchday: 1 }),
  result('bb-rsb-wac-2026-10-18', '2026-10-18T12:00:00Z', CLUB.rsb, WAC, [56, 66], { matchday: 2 }),
  // Club graphic, 26 Oct 2026: Wydad 61-51 FUS Rabat, 19:00 in Casablanca (UTC+0 since 20 Sep 2026)
  result('bb-wac-fus-2026-10-26', '2026-10-26T19:00:00Z', WAC, CLUB.fus, [61, 51], { matchday: 3, venue: HOME_VENUE }),
  result('bb-wac-asc-2026-11-02', '2026-11-02T12:00:00Z', WAC, CLUB.asc, [67, 36], { matchday: 4 }),
  result('bb-mtb-wac-2026-11-08', '2026-11-08T12:00:00Z', CLUB.mtb, WAC, [39, 76], { matchday: 5 }),
  result('bb-wac-irt-2026-11-16', '2026-11-16T12:00:00Z', WAC, CLUB.irt, [63, 40], { matchday: 6 }),
  result('bb-kacm-wac-2026-11-23', '2026-11-23T12:00:00Z', CLUB.kacm, WAC, [63, 74], { matchday: 7 }),
  // Club and webook graphics: Monday 30 Nov, 19:00, Salle Complexe Sportif Med V
  result('bb-wac-ass-2026-11-30', '2026-11-30T19:00:00Z', WAC, CLUB.ass, [76, 53], { matchday: 8, venue: HOME_VENUE }),
];

const MAS = { id: 'tm_446779', name: 'MAS Fès', short_name: 'MAS' };
const FAR = { id: 'tm_029484', name: 'AS FAR', short_name: 'ASFAR' };
const CODM = { id: 'tm_446704', name: 'CODM Meknès', short_name: 'CODM' };

/**
 * Wydad's 2026-27 league programme, from the club's poster "Championnat national – Programme saison
 * 2026/2027" (matchday, opponent, home or away). Dates come from the games entered in the admin.
 */
export const BASKETBALL_PROGRAMME: ScheduleEntry[] = [
  { matchday: 1, opponent: CLUB.ase, home: true },
  { matchday: 2, opponent: CLUB.rsb, home: false },
  { matchday: 3, opponent: CLUB.fus, home: true },
  { matchday: 4, opponent: CLUB.asc, home: true },
  { matchday: 5, opponent: CLUB.mtb, home: false },
  { matchday: 6, opponent: CLUB.irt, home: true },
  { matchday: 7, opponent: CLUB.kacm, home: false },
  { matchday: 8, opponent: CLUB.ass, home: true },
  { matchday: 9, opponent: FAR, home: false },
  { matchday: 10, opponent: CODM, home: true },
  { matchday: 11, opponent: MAS, home: false },
];

/** Upcoming first, soonest first */
export function upcomingBasketball(now = new Date()): Match[] {
  return BASKETBALL_FIXTURES.filter((m) => m.status !== 'finished' && new Date(m.kickoff).getTime() + 3 * 3_600_000 > now.getTime()).sort((a, b) =>
    a.kickoff.localeCompare(b.kickoff),
  );
}

/** Results, latest first */
export function basketballResults(): Match[] {
  return BASKETBALL_FIXTURES.filter((m) => m.status === 'finished').sort((a, b) => b.kickoff.localeCompare(a.kickoff));
}

/** Results of the last two weeks, for the home calendar */
export function recentBasketball(now = new Date(), days = 14): Match[] {
  return basketballResults().filter((m) => now.getTime() - new Date(m.kickoff).getTime() < days * 86_400_000);
}

// ── Squad, staff, standings, honours ──
// Filled in by hand as the club publishes them; each page shows a notice while its list is empty.

export type BasketballPosition = 'point_guard' | 'shooting_guard' | 'small_forward' | 'power_forward' | 'center';
export const BASKETBALL_POSITIONS: BasketballPosition[] = ['point_guard', 'shooting_guard', 'small_forward', 'power_forward', 'center'];

export interface BasketballPlayer {
  id: string;
  name: string;
  number: number | null;
  position: BasketballPosition | null;
  photo?: string;
}

/**
 * 2026-27 squad as given by the club (number and name). Positions aren't known yet. Players
 * entered in the admin replace this list.
 */
const player = (number: number, name: string): BasketballPlayer => ({ id: `bb-${number}`, name, number, position: null });
export const BASKETBALL_SQUAD: BasketballPlayer[] = [
  player(4, 'Reda Ali Harras'),
  player(5, 'Ali Sakine'),
  player(6, 'Rochdi Benzouien'),
  player(11, 'Abdelhakim Zouita'),
  player(13, 'Youssef Tbitbi'),
  player(15, 'Othmane El Gana'),
  player(24, 'Fuller Jr'),
  player(25, 'Marouane El Hanini'),
  player(44, 'Abderrahim Najah'),
];

export interface BasketballStaffMember {
  name: string;
  name_ar?: string;
  role: { ar: string; fr: string; en: string };
  head?: boolean;
}

/** As given by the club */
export const BASKETBALL_STAFF: BasketballStaffMember[] = [
  { name: 'Driss Akil', role: { fr: 'Entraîneur principal', en: 'Head coach', ar: 'المدرب الرئيسي' }, head: true },
];

export interface BasketballStandingRow {
  position: number;
  team: { id: string; name: string; short_name: string };
  played: number;
  won: number;
  lost: number;
  /** Points scored and conceded, when known */
  points_for?: number;
  points_against?: number;
  /** The difference as the league publishes it; takes precedence over points_for - points_against */
  point_diff?: number;
  /** 2 for a win, 1 for a loss */
  points: number;
}

// Sofascore, Division Excellence 26/27, 30 Nov 2026 (after Wydad 76-53 AS Salé). Clubs without a
// football id get a bb- id and show their initials.
const standing = (position: number, team: BasketballStandingRow['team'], won: number, lost: number, point_diff: number): BasketballStandingRow => ({
  position,
  team,
  played: won + lost,
  won,
  lost,
  points: 2 * won + lost,
  point_diff,
});

export const BASKETBALL_STANDINGS: BasketballStandingRow[] = [
  standing(1, WAC, 8, 0, 191),
  standing(2, MAS, 7, 1, 214),
  standing(3, CLUB.fus, 6, 1, 197),
  standing(4, CLUB.ass, 5, 3, 11),
  standing(5, CLUB.irt, 5, 3, -91),
  standing(6, CLUB.kacm, 4, 4, 13),
  standing(7, CLUB.asc, 3, 5, -55),
  standing(8, FAR, 3, 4, 32),
  standing(9, CODM, 2, 6, -90),
  standing(10, CLUB.rsb, 2, 6, -74),
  standing(11, CLUB.ase, 2, 6, -94),
  standing(12, CLUB.mtb, 0, 8, -254),
];

/** Points difference of a standings row: the one entered, else scored − conceded when both are known */
export function standingDiff(row: Pick<BasketballStandingRow, 'point_diff' | 'points_for' | 'points_against'>): number | null {
  if (row.point_diff != null) return row.point_diff;
  if (row.points_for != null && row.points_against != null) return row.points_for - row.points_against;
  return null;
}

/** "+191", "-91", "0", or "—" when unknown */
export function formatDiff(diff: number | null): string {
  if (diff == null) return '—';
  return diff > 0 ? `+${diff}` : String(diff);
}

export interface BasketballTrophy {
  name: { ar: string; fr: string; en: string };
  years: string[];
  /** Number of titles when the seasons aren't listed */
  count?: number;
}

/** As given by the club; the seasons of each title aren't listed yet */
export const BASKETBALL_HONOURS: BasketballTrophy[] = [
  { name: { fr: 'Botola Pro', en: 'Botola Pro', ar: 'البطولة الاحترافية' }, years: [], count: 10 },
  { name: { fr: 'Coupe du Trône', en: 'Throne Cup', ar: 'كأس العرش' }, years: [], count: 4 },
];
