import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FootballNav } from '@/components/team/FootballNav';
import { MuseumEntrance } from '@/components/museum/MuseumEntrance';
import { NationalRoom } from '@/components/museum/NationalRoom';
import { InternationalRoom } from '@/components/museum/InternationalRoom';
import { HallOfGlory } from '@/components/museum/HallOfGlory';
import { MuseumClosing } from '@/components/museum/MuseumClosing';
import type { Lang } from '@/lib/palmares';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'football' });
  return { title: t('honours') };
}

/**
 * The football honours as a museum visit: the entrance and its 22 league titles, the national
 * trophy room, the international room, the Hall of Glory, and the way out. Every count comes from
 * lib/palmares.ts (lib/club-info.ts). No timeline room yet: the key dates exist, but no archive
 * photographs to show with them.
 */
export default async function FootballHonoursPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = (locale === 'ar' || locale === 'fr' ? locale : 'en') as Lang;

  return (
    <div className="bg-museum-hall">
      {/* The team's tabs keep the site's light bar above the dark hall */}
      <div className="bg-surface">
        <FootballNav active="honours" />
      </div>
      <MuseumEntrance />
      <NationalRoom lang={lang} />
      <InternationalRoom lang={lang} />
      <HallOfGlory lang={lang} />
      <MuseumClosing lang={lang} />
    </div>
  );
}
