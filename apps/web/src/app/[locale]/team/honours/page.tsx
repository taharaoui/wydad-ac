import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FootballNav } from '@/components/team/FootballNav';
import { HonoursPage } from '@/components/honours/HonoursPage';
import type { Lang } from '@/lib/palmares';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'football' });
  return { title: t('honours') };
}

/** The honours under the first team's tabs (the same page as /club/honours) */
export default async function FootballHonoursPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = (locale === 'ar' || locale === 'fr' ? locale : 'en') as Lang;

  return (
    <>
      <FootballNav active="honours" />
      <HonoursPage lang={lang} />
    </>
  );
}
