import type { Match } from '@/types';

/** The side that won a finished game, or null (not finished, a score missing, or a draw) */
export function winnerSide(match: Pick<Match, 'status' | 'score_home' | 'score_away'>): 'home' | 'away' | null {
  if (match.status !== 'finished' || match.score_home == null || match.score_away == null) return null;
  if (match.score_home === match.score_away) return null;
  return match.score_home > match.score_away ? 'home' : 'away';
}
