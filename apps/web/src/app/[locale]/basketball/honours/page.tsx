import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BasketballHonours } from '@/components/honours/HonoursPage';
import { SectionPage } from '@/components/basketball/SectionPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'basketball' });
  return { title: `${t('honours')} · ${t('title')}` };
}

/** Wydad Basketball's trophies and every season they were won (lib/club-info.ts) */
export default async function BasketballHonoursPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'basketball' });
  const lang = (locale === 'ar' || locale === 'fr' ? locale : 'en') as 'ar' | 'fr' | 'en';

  return (
    <SectionPage active="honours" title={t('honours')} season={t('title')}>
      <BasketballHonours lang={lang} />
    </SectionPage>
  );
}
