/**
 * Old match ids → the id a match has now. Links shared, articles and notes keep working.
 *
 * The site's football data came from TheStatsAPI (ids mt_…) until December 2026; it now comes from
 * Goal API. Every Wydad 2026-27 game TheStatsAPI listed leads to its Goal API fixture.
 */
export const LEGACY_MATCH_IDS: Record<string, string> = {
  mt_982767800: 'cmtwihhyf5ec6qs07aa74zwqo', // MD1 Wydad – Widad Temara
  mt_735424375: 'cmu9exfop16wikm08sjxacs94', // MD2 DHJ – Wydad
  mt_982177608: 'cmuuzned3tv2vti07yy6v9d7j', // MD3 Wydad – CODM
  mt_371866534: 'cmuuzodrtu4noti07roj377su', // MD4 Wydad – Amal Tiznit
  mt_468151508: 'cmvgff319ojujnv07n48jhibs', // MD5 Union Touarga – Wydad
  mt_890646438: 'cmvgfhvdir4bsnv073gb9a5t8', // MD6 Wydad – Moghreb Tétouan
  mt_982484323: 'cmvgfjihqrkpgnv0781rvevx8', // MD7 Kawkab – Wydad
  mt_029820240: 'cmuvsfta533cyti07oe2tgllg', // MD9 Zemamra – Wydad
  mt_896498953: 'cmuvsfy5e35doti07pv754n1c', // MD10 Wydad – MAS
};

export const currentMatchId = (id: string): string => LEGACY_MATCH_IDS[id] ?? id;

/** Every id a match has been known by, its current one first */
export const matchIds = (id: string): string[] => {
  const current = currentMatchId(id);
  return [current, ...Object.keys(LEGACY_MATCH_IDS).filter((old) => LEGACY_MATCH_IDS[old] === current)];
};
