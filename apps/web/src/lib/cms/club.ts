import 'server-only';
import type { Match } from '@/types';
import type { Tables } from '@/types/database';
import { ESPOIRS_STAFF, STAFF, STAFF_PHOTOS, type StaffCategory, type StaffMember } from '@/lib/staff';
import { BASKETBALL_FIXTURES, BASKETBALL_STANDINGS, BASKETBALL_TICKETS, DISLOG_LEAGUE, type BasketballStandingRow } from '@/lib/basketball';
import { WYDAD_TEAM_ID } from '@/lib/clubs';
import { matchIds } from '@/lib/legacy-match-ids';
import { MATCH_NOTES, type MatchNote } from '@/lib/match-notes';
import { getSection, type SectionKey } from '@/lib/sections';
import { cmsRead, dataRead, unwrap } from './read';
import { asL10n, full, pick } from './l10n';

// ── Staff ──

const BUNDLED_STAFF: Record<string, StaffMember[]> = { first_team: STAFF, espoirs: ESPOIRS_STAFF };

/**
 * Published staff of a squad, head coach first (first_team = men's football). A squad with no one
 * published in the CMS yet keeps the staff bundled here.
 */
export async function getStaff(squad = 'first_team'): Promise<StaffMember[]> {
  return cmsRead('staff_members', BUNDLED_STAFF[squad] ?? [], async (db) => {
    const rows = unwrap(await db.from('staff_members').select('*').eq('squad', squad).order('is_head', { ascending: false }).order('sort')) ?? [];
    if (rows.length === 0) return null;
    return rows.map((r) => ({
      name: r.name,
      name_ar: r.name_ar ?? undefined,
      role: full(r.role),
      category: r.category as StaffCategory,
      head: r.is_head,
      nationality: r.nationality ? full(r.nationality) : undefined,
      photo: r.photo_url ?? undefined,
      statement: r.statement_url ?? undefined,
    }));
  });
}

// ── Galleries ──

export interface GalleryImage {
  src: string;
  width?: number;
  height?: number;
  caption?: string;
}

const BUNDLED_GALLERIES: Record<string, GalleryImage[]> = {
  'staff-first-team': STAFF_PHOTOS,
};

/** Photos of a published gallery, in order (empty when the gallery is a draft or doesn't exist) */
export async function getGallery(slug: string, locale: string): Promise<GalleryImage[]> {
  return cmsRead('galleries', BUNDLED_GALLERIES[slug] ?? [], async (db) => {
    const gallery = unwrap(await db.from('galleries').select('id').eq('slug', slug).maybeSingle());
    if (!gallery) return [];
    const items = unwrap(await db.from('gallery_items').select('*').eq('gallery_id', gallery.id).order('sort')) ?? [];
    return items.map((i) => ({ src: i.image_url, width: i.width ?? undefined, height: i.height ?? undefined, caption: pick(i.caption, locale) || undefined }));
  });
}

// ── Fixtures no feed covers (basketball…) ──

export interface ManualFixtures {
  matches: Match[];
  /** Ticket page by match id */
  tickets: Record<string, string>;
}

/**
 * A CMS team as the pages expect it. Crests and "is it Wydad" checks go by the club's id (tm_… or
 * bb-…), so a team marked is_wydad is always the Wydad, whatever its own id.
 */
function toTeamRef(t: Tables<'teams'> | undefined, fallbackId: string): Match['home_team'] {
  return {
    id: t?.is_wydad ? WYDAD_TEAM_ID : t?.external_id ?? t?.slug ?? fallbackId,
    name: t?.name ?? '',
    short_name: t?.short_name ?? t?.name ?? '',
    logo_url: t?.logo_url ?? undefined,
  };
}

/**
 * Published games of a sport, entered in the admin (matches table). Read as soon as Supabase is
 * configured; until a game is published there, or if the read fails, the games in lib/basketball.ts.
 */
export async function getManualFixtures(sport: 'basketball'): Promise<ManualFixtures> {
  return dataRead<ManualFixtures>('matches', { matches: BASKETBALL_FIXTURES, tickets: BASKETBALL_TICKETS }, async (db) => {
    const rows = unwrap(await db.from('matches').select('*').eq('sport', sport).order('kickoff')) ?? [];
    if (rows.length === 0) return null;
    const ids = (key: 'competition_id' | 'home_team_id' | 'away_team_id') => [...new Set(rows.map((r) => r[key]))];
    const [competitions, teams] = await Promise.all([
      db.from('competitions').select('*').in('id', ids('competition_id')).then(unwrap),
      db.from('teams').select('*').in('id', [...new Set([...ids('home_team_id'), ...ids('away_team_id')])]).then(unwrap),
    ]);
    const comp = new Map((competitions ?? []).map((c) => [c.id, c]));
    const team = new Map((teams ?? []).map((t) => [t.id, t]));
    const matches: Match[] = rows.map((r) => {
      const c = comp.get(r.competition_id);
      return {
        id: r.slug,
        sport: r.sport === 'basketball' ? 'basketball' : 'football',
        competition: c ? { id: c.slug, name: c.name, short_name: c.short_name ?? c.name, country: 'Morocco' } : DISLOG_LEAGUE,
        home_team: toTeamRef(team.get(r.home_team_id), r.home_team_id),
        away_team: toTeamRef(team.get(r.away_team_id), r.away_team_id),
        status: r.match_status,
        kickoff: r.kickoff,
        matchday: r.matchday ?? undefined,
        venue: r.venue ?? undefined,
        score_home: r.score_home,
        score_away: r.score_away,
        minute: null,
      };
    });
    const tickets = Object.fromEntries(rows.filter((r) => r.tickets_url).map((r) => [r.slug, r.tickets_url!]));
    return { matches, tickets };
  });
}

/**
 * DISLOG Basketball League table entered in the admin (standings), by position. Read as soon as
 * Supabase is configured; while it has no row, or if the read fails, the table in lib/basketball.ts.
 */
export async function getBasketballStandings(): Promise<BasketballStandingRow[]> {
  return dataRead('standings', BASKETBALL_STANDINGS, async (db) => {
    const league = unwrap(await db.from('competitions').select('id').eq('slug', DISLOG_LEAGUE.id).maybeSingle());
    if (!league) return null;
    const rows = unwrap(await db.from('standings').select('*').eq('competition_id', league.id).order('position')) ?? [];
    if (rows.length === 0) return null;
    const teams = unwrap(await db.from('teams').select('*').in('id', [...new Set(rows.map((r) => r.team_id))])) ?? [];
    const team = new Map(teams.map((t) => [t.id, t]));
    return rows
      .map((r) => ({
        position: r.position,
        team: toTeamRef(team.get(r.team_id), r.team_id),
        played: r.played,
        won: r.won,
        lost: r.lost,
        points: r.points,
        points_for: r.points_for ?? undefined,
        points_against: r.points_against ?? undefined,
        point_diff: r.point_diff ?? undefined,
      }))
      .sort((a, b) => a.position - b.position);
  });
}

/** Upcoming first, soonest first (a game stays listed for 3 hours after tip-off) */
export function upcoming(matches: Match[], now = new Date()): Match[] {
  return matches
    .filter((m) => m.status !== 'finished' && new Date(m.kickoff).getTime() + 3 * 3_600_000 > now.getTime())
    .sort((a, b) => a.kickoff.localeCompare(b.kickoff));
}

/** Results, latest first */
export function results(matches: Match[]): Match[] {
  return matches.filter((m) => m.status === 'finished').sort((a, b) => b.kickoff.localeCompare(a.kickoff));
}

/** Results of the last two weeks, for the home calendar */
export function recent(matches: Match[], now = new Date(), days = 14): Match[] {
  return results(matches).filter((m) => now.getTime() - new Date(m.kickoff).getTime() < days * 86_400_000);
}

/**
 * Games of a hand-entered sport on the home calendar: the upcoming ones, the results of the last two
 * weeks, and always the last `latest` results however old they are
 */
export function forHomeCalendar(matches: Match[], now = new Date(), latest = 3): Match[] {
  const picked = new Map<string, Match>();
  for (const m of [...results(matches).slice(0, latest), ...recent(matches, now), ...upcoming(matches, now)]) picked.set(m.id, m);
  return [...picked.values()];
}

/**
 * Cards of the home calendar, oldest first: the football games from the feed and the hand-entered
 * basketball ones. A finished game never links to the ticketing.
 */
export function homeFixtureItems(football: Match[], manual: ManualFixtures, now = new Date()): { match: Match; ticketsUrl?: string }[] {
  return [...football, ...forHomeCalendar(manual.matches, now)]
    .sort((x, y) => x.kickoff.localeCompare(y.kickoff))
    .map((match) => ({ match, ticketsUrl: match.status === 'finished' ? undefined : manual.tickets[match.id] }));
}

// ── Notes added to TheStatsAPI matches ──

export interface MatchExtras extends MatchNote {
  highlightYoutubeId?: string;
}

export async function getMatchNote(matchId: string): Promise<MatchExtras | undefined> {
  const found = await cmsRead<{ note?: MatchExtras }>('match_notes', { note: matchIds(matchId).map((id) => MATCH_NOTES[id]).find(Boolean) }, async (db) => {
    const row = (unwrap(await db.from('match_notes').select('*').in('external_match_id', matchIds(matchId)).order('updated_at', { ascending: false }).limit(1)) ?? [])[0];
    if (!row) return { note: undefined };
    return {
      note: {
        venue: row.venue ?? undefined,
        officials: (row.officials as unknown as MatchNote['officials']) ?? [],
        goals: (row.goals as unknown as MatchNote['goals']) ?? [],
        highlightYoutubeId: row.highlight_youtube_id ?? undefined,
      },
    };
  });
  return found.note;
}

// ── Player photos set in the CMS for TheStatsAPI players ──

/** external id (pl_…) → photo URL, for published players that have one */
export async function getCmsPlayerPhotos(externalIds: string[]): Promise<Record<string, string>> {
  if (externalIds.length === 0) return {};
  return cmsRead('players/photos', {} as Record<string, string>, async (db) => {
    const rows = unwrap(await db.from('players').select('external_id, photo_url').in('external_id', externalIds).not('photo_url', 'is', null)) ?? [];
    return Object.fromEntries(rows.map((r) => [r.external_id!, r.photo_url!]));
  });
}

// ── Squads entered in the CMS (teams TheStatsAPI doesn't cover: Espoirs, basketball) ──

export interface CmsPlayer {
  id: string;
  name: string;
  name_ar?: string;
  number: number | null;
  /** Position key (goalkeeper…, point_guard…), null when not given */
  position: string | null;
  photo?: string;
}

/** Published players of a sport, or of one team by slug, in the order set in the CMS */
export async function getCmsSquad(filter: { sport: Tables<'players'>['sport'] } | { team: string }): Promise<CmsPlayer[]> {
  return cmsRead('players', [] as CmsPlayer[], async (db) => {
    let query = db.from('players').select('id, name, name_ar, number, position, photo_url').order('sort').order('name');
    if ('team' in filter) {
      const team = unwrap(await db.from('teams').select('id').eq('slug', filter.team).maybeSingle());
      if (!team) return [];
      query = query.eq('team_id', team.id);
    } else {
      query = query.eq('sport', filter.sport);
    }
    const rows = unwrap(await query) ?? [];
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      name_ar: r.name_ar ?? undefined,
      number: r.number,
      position: r.position,
      photo: r.photo_url ?? undefined,
    }));
  });
}

// ── Section highlights ──

export interface ResolvedHighlight {
  id: string;
  image: string;
  date: string;
  url: string;
  title: string;
  text: string;
  cta?: string;
}

/** Highlights of a section from the CMS; null while the CMS isn't live (the page uses its bundled ones) */
export async function getSectionHighlights(section: SectionKey, locale: string): Promise<ResolvedHighlight[] | null> {
  return cmsRead<ResolvedHighlight[] | null>('section_highlights', null, async (db) => {
    const rows = unwrap(await db.from('section_highlights').select('*').eq('section', section).order('sort').order('published_on', { ascending: false })) ?? [];
    return rows.map((r) => ({
      id: r.id,
      image: r.image_url,
      date: r.published_on,
      url: r.source_url,
      title: pick(r.title, locale),
      text: pick(r.text, locale),
      cta: Object.keys(asL10n(r.cta_label)).length ? pick(r.cta_label, locale) : undefined,
    }));
  });
}

// ── Membership offers ──

export interface MembershipOffer {
  name: string;
  price?: number;
  currency: string;
  benefits: string[];
  ctaUrl?: string;
  availability: 'available' | 'sold_out' | 'coming_soon';
}

/** A published offer by slug; null while the CMS isn't live or when unpublished */
export async function getMembershipOffer(slug: string, locale: string): Promise<MembershipOffer | null> {
  return cmsRead<MembershipOffer | null>('membership_offers', null, async (db) => {
    const r = unwrap(await db.from('membership_offers').select('*').eq('slug', slug).maybeSingle());
    if (!r) return null;
    return {
      name: pick(r.name, locale),
      price: r.price_amount ?? undefined,
      currency: r.currency,
      benefits: (Array.isArray(r.benefits) ? r.benefits : []).map((b) => pick(b, locale)).filter(Boolean),
      ctaUrl: r.cta_url ?? undefined,
      availability: r.availability as MembershipOffer['availability'],
    };
  });
}

// ── CMS pages ──

export type PageBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'quote'; text: string; cite?: string }
  | { type: 'image'; url: string; caption?: string };

export interface CmsPage {
  slug: string;
  title: string;
  summary?: string;
  cover?: string;
  blocks: PageBlock[];
  seoTitle?: string;
  seoDescription?: string;
}

export function resolveBlocks(raw: unknown, locale: string): PageBlock[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((b): PageBlock[] => {
    if (!b || typeof b !== 'object') return [];
    const block = b as Record<string, unknown>;
    switch (block.type) {
      case 'heading':
      case 'paragraph': {
        const text = pick(block.text as never, locale);
        return text ? [{ type: block.type, text }] : [];
      }
      case 'quote': {
        const text = pick(block.text as never, locale);
        return text ? [{ type: 'quote', text, cite: typeof block.cite === 'string' ? block.cite : undefined }] : [];
      }
      case 'image':
        return typeof block.url === 'string' ? [{ type: 'image', url: block.url, caption: pick(block.caption as never, locale) || undefined }] : [];
      default:
        return [];
    }
  });
}

export function toCmsPage(row: Tables<'pages'>, locale: string): CmsPage {
  return {
    slug: row.slug,
    title: pick(row.title, locale),
    summary: pick(row.summary, locale) || undefined,
    cover: row.cover_url ?? undefined,
    blocks: resolveBlocks(row.blocks, locale),
    seoTitle: pick(row.seo_title, locale) || undefined,
    seoDescription: pick(row.seo_description, locale) || undefined,
  };
}

export async function getCmsPage(slug: string, locale: string): Promise<CmsPage | null> {
  const found = await cmsRead<{ page: CmsPage | null }>('pages', { page: null }, async (db) => {
    const row = unwrap(await db.from('pages').select('*').eq('slug', slug).maybeSingle());
    return { page: row ? toCmsPage(row, locale) : null };
  });
  return found.page;
}
