/**
 * Old match ids → the id a match has now. Links shared, articles and notes keep working.
 *
 * Goal API has given four of its 2026-27 ids to other matches (Malawi, Turkmenistan, Myanmar) and
 * no longer lists these Wydad games: they go by their TheStatsAPI id (mt_…, lib/botola-season.ts).
 * Matchday 1 keeps its Goal API id.
 */
export const LEGACY_MATCH_IDS: Record<string, string> = {
  mt_982767800: 'cmtwihhyf5ec6qs07aa74zwqo',
  cmu9exfop16wikm08sjxacs94: 'mt_735424375',
  cmuuzned3tv2vti07yy6v9d7j: 'mt_982177608',
  cmuuzodrtu4noti07roj377su: 'mt_371866534',
  cmvgff319ojujnv07n48jhibs: 'mt_468151508',
};

export const currentMatchId = (id: string): string => LEGACY_MATCH_IDS[id] ?? id;

/** Every id a match has been known by, its current one first */
export const matchIds = (id: string): string[] => {
  const current = currentMatchId(id);
  return [current, ...Object.keys(LEGACY_MATCH_IDS).filter((old) => LEGACY_MATCH_IDS[old] === current)];
};
