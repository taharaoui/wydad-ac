import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GOALKEEPER_FRONT, JERSEY_FRONT, getSquad } from '@/services/players';
import { FootballNav } from '@/components/team/FootballNav';
import { SquadGrid, type SquadPlayer } from '@/components/team/SquadGrid';
import { PendingNotice } from '@/components/basketball/SectionPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'football' });
  return { title: t('squad') };
}

/** First-team squad of the season, from Supabase (first_team_players), each player shown by his shirt */
export default async function TeamPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'football' });

  // Already by line, then shirt number
  const players: SquadPlayer[] = (await getSquad()).map((p) => ({
    id: p.id,
    name: p.name,
    firstName: p.first_name ?? undefined,
    lastName: p.last_name ?? undefined,
    number: p.number,
    position: p.position,
    jersey: p.jersey_image_url
      ? { src: p.jersey_image_url, alt: t('jersey_alt', { name: p.jersey_name ?? p.name, number: String(p.number) }) }
      : undefined,
  }));

  return (
    <div>
      <FootballNav active="squad" />
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <h1 className="font-condensed text-6xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic sm:text-7xl">{t('squad')}</h1>
        <p className="mt-3 font-condensed text-2xl font-bold text-fg">{t('season')}</p>
        <div className="mt-12">{players.length ? <SquadGrid players={players} variant="jersey" front={JERSEY_FRONT} goalkeeperFront={GOALKEEPER_FRONT} /> : <PendingNotice text={t('squad_pending')} />}</div>
      </div>
    </div>
  );
}
