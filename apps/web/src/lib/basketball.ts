import type { Match } from '@/types';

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

/** Ticket pages (the club's platform wydad.ticketing.ma, or webook.com), by fixture id */
export const BASKETBALL_TICKETS: Record<string, string> = {
  'bb-wac-ass-2026-11-30': 'https://wydad.ticketing.ma/event/390/WAC-vs-ASS',
};

export const BASKETBALL_FIXTURES: Match[] = [
  {
    id: 'bb-wac-fus-2026-10-26',
    sport: 'basketball',
    competition: DISLOG_LEAGUE,
    home_team: { id: 'tm_805667', name: 'Wydad AC', short_name: 'WAC' },
    away_team: { id: 'tm_337870', name: 'FUS Rabat', short_name: 'FUS' },
    status: 'finished',
    kickoff: '2026-10-26T19:00:00Z', // 19:00 in Casablanca (UTC+0 since 20 Sep 2026)
    matchday: 3,
    venue: 'Salle du complexe sportif Mohammed V, Casablanca',
    // Club graphic, 26 Oct 2026: Wydad 61-51 FUS Rabat
    score_home: 61,
    score_away: 51,
    minute: null,
  },
  {
    // Club and webook graphics: "Next Game", Monday 30 Nov, 19:00, Salle Complexe Sportif Med V
    id: 'bb-wac-ass-2026-11-30',
    sport: 'basketball',
    competition: DISLOG_LEAGUE,
    home_team: { id: 'tm_805667', name: 'Wydad AC', short_name: 'WAC' },
    away_team: { id: 'bb-as-sale', name: 'AS Salé', short_name: 'ASS' },
    status: 'scheduled',
    kickoff: '2026-11-30T19:00:00Z', // 19:00 in Casablanca (UTC+0 since 20 Sep 2026)
    venue: 'Salle du complexe sportif Mohammed V, Casablanca',
    score_home: null,
    score_away: null,
    minute: null,
  },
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

export const BASKETBALL_SQUAD: BasketballPlayer[] = [];

export interface BasketballStaffMember {
  name: string;
  name_ar?: string;
  role: { ar: string; fr: string; en: string };
  head?: boolean;
}

export const BASKETBALL_STAFF: BasketballStaffMember[] = [];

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

// FRMBB graphic "Classement - DBL" after matchday 4 (Nov 2026). Clubs without a football id get a
// bb- id and show their initials.
const standing = (position: number, id: string, name: string, short_name: string, won: number, lost: number): BasketballStandingRow => ({
  position,
  team: { id, name, short_name },
  played: won + lost,
  won,
  lost,
  points: 2 * won + lost,
});

export const BASKETBALL_STANDINGS: BasketballStandingRow[] = [
  standing(1, 'tm_446779', 'MAS Fès', 'MAS', 4, 0),
  standing(2, 'tm_805667', 'Wydad AC', 'WAC', 4, 0),
  standing(3, 'tm_337870', 'FUS Rabat', 'FUS', 3, 1),
  standing(4, 'bb-as-sale', 'AS Salé', 'ASS', 3, 1),
  standing(5, 'tm_1309697', 'Ittihad Tanger', 'IRT', 3, 1),
  standing(6, 'tm_602409', 'Kawkab Marrakech', 'KACM', 2, 2),
  standing(7, 'tm_029484', 'AS FAR', 'ASFAR', 1, 3),
  standing(8, 'tm_446704', 'CODM Meknès', 'CODM', 1, 3),
  standing(9, 'tm_4560072', 'RS Berkane', 'RSB', 1, 3),
  standing(10, 'bb-ase', 'ASE', 'ASE', 1, 3),
  standing(11, 'bb-alliance-casablanca', 'Alliance Sportive Casablanca', 'ASC', 1, 3),
  standing(12, 'bb-majd-tanja', 'Majd Tanger', 'MTB', 0, 4),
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
}

export const BASKETBALL_HONOURS: BasketballTrophy[] = [];
