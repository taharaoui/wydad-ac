import type { Lang } from '@/lib/palmares';
import { MuseumEntrance } from './MuseumEntrance';
import { NationalRoom } from './NationalRoom';
import { InternationalRoom } from './InternationalRoom';
import { HallOfGlory } from './HallOfGlory';
import { MuseumClosing } from './MuseumClosing';

/**
 * The football honours as a museum visit (/club/honours, and /team/honours under the team's tabs):
 * the entrance and its 22 league titles, the national trophy room, the international room, the
 * Hall of Glory, and the way out. Every count comes from lib/palmares.ts (lib/club-info.ts). No
 * timeline room yet: the key dates exist, but no archive photographs to show with them.
 */
export function HonoursMuseum({ lang }: { lang: Lang }) {
  return (
    <>
      <MuseumEntrance />
      <NationalRoom lang={lang} />
      <InternationalRoom lang={lang} />
      <HallOfGlory lang={lang} />
      <MuseumClosing lang={lang} />
    </>
  );
}
