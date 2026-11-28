import 'server-only';
import type { Player, Position } from '@/types';
import type { Tables } from '@/types/database';
import { createDataClient } from '@/lib/supabase/public';
import { unwrap } from '@/lib/cms/read';

/** Season of the first-team squad shown on the site (first_team_players.season) */
export const SQUAD_SEASON = '2026-2027';

/** Match-day front of the shirt, shared by every player: the squad cards turn from it to each player's back */
export const JERSEY_FRONT = '/assets/jerseys/front.webp';
/** Goalkeeper kit front, shown on the goalkeepers' cards instead */
export const GOALKEEPER_FRONT = '/jerseys/gk-front.webp';

const POSITIONS: Record<string, Position> = { GK: 'goalkeeper', DEF: 'defender', MID: 'midfielder', FWD: 'forward' };
const LINES: Position[] = ['goalkeeper', 'defender', 'midfielder', 'forward'];
// Every column: first_name and last_name arrive with a later migration, and the squad must load either way
const COLUMNS = '*';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Row = Tables<'first_team_players'>;

function toPlayer(r: Row): Player {
  return {
    id: r.id,
    name: r.full_name,
    first_name: r.first_name ?? null,
    last_name: r.last_name ?? null,
    number: r.shirt_number,
    position: POSITIONS[r.position] ?? 'midfielder',
    jersey_name: r.jersey_name,
    jersey_image_url: r.jersey_image_url,
  };
}

/** By line (goalkeepers first), then shirt number */
export function byLine(a: Player, b: Player): number {
  return LINES.indexOf(a.position) - LINES.indexOf(b.position) || a.number - b.number;
}

/** Runs a read on Supabase; logs and returns the fallback when it isn't configured or the query fails */
async function read<T>(label: string, fallback: T, query: (db: NonNullable<ReturnType<typeof createDataClient>>) => Promise<T>): Promise<T> {
  const db = createDataClient();
  if (!db) return fallback;
  try {
    return await query(db);
  } catch (err) {
    console.warn(`[players] ${label} failed:`, err instanceof Error ? err.message : err);
    return fallback;
  }
}

/** Active first-team players of the season, from Supabase, by line then shirt number */
export async function getSquad(season = SQUAD_SEASON): Promise<Player[]> {
  return read('getSquad', [], async (db) => {
    const rows = unwrap(await db.from('first_team_players').select(COLUMNS).eq('season', season).eq('is_active', true).order('shirt_number')) ?? [];
    return rows.map(toPlayer).sort(byLine);
  });
}

/** One active first-team player by id, or null */
export async function getPlayerById(id: string): Promise<Player | null> {
  if (!UUID.test(id)) return null;
  return read('getPlayerById', null, async (db) => {
    const row = unwrap(await db.from('first_team_players').select(COLUMNS).eq('id', id).eq('is_active', true).maybeSingle());
    return row ? toPlayer(row) : null;
  });
}
