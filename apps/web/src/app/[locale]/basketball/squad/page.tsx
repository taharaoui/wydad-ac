import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BASKETBALL_POSITIONS, BASKETBALL_SQUAD, type BasketballPlayer, type BasketballPosition } from '@/lib/basketball';
import { getCmsSquad } from '@/lib/cms/club';
import { PendingNotice, SectionPage } from '@/components/basketball/SectionPage';
import { BasketballJerseyGrid } from '@/components/basketball/BasketballJerseyGrid';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'basketball' });
  return { title: `${t('squad')} · ${t('title')}` };
}

export default async function BasketballSquadPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'basketball' });
  // Players entered in the CMS, else the bundled list
  const cms = (await getCmsSquad({ sport: 'basketball' })).map(
    (p): BasketballPlayer => ({
      id: p.id,
      name: locale === 'ar' && p.name_ar ? p.name_ar : p.name,
      number: p.number,
      position: (BASKETBALL_POSITIONS as string[]).includes(p.position ?? '') ? (p.position as BasketballPosition) : null,
      photo: p.photo,
    }),
  );
  const rank = (p: BasketballPlayer) => (p.position ? BASKETBALL_POSITIONS.indexOf(p.position) : BASKETBALL_POSITIONS.length);
  const players = [...(cms.length ? cms : BASKETBALL_SQUAD)].sort((a, b) => rank(a) - rank(b) || (a.number ?? 999) - (b.number ?? 999));

  return (
    <SectionPage active="squad" title={t('squad')} season={t('season')}>
      {players.length === 0 ? (
        <PendingNotice text={t('squad_pending')} />
      ) : (
        <BasketballJerseyGrid
          backAlt=""
          players={players.map((p) => ({ id: p.id, name: p.name, number: p.number, position: p.position ? t(`pos_${p.position}`) : undefined }))}
        />
      )}
    </SectionPage>
  );
}
