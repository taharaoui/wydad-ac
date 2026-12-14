import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HonoursPage } from '@/components/honours/HonoursPage';
import type { Lang } from '@/lib/palmares';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'club' });
  return { title: t('honours') };
}

/** The club's honours, on their own (the Club menu's "Honours" link) */
export default async function ClubHonoursPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = (locale === 'ar' || locale === 'fr' ? locale : 'en') as Lang;

  return (
    <HonoursPage lang={lang} />
  );
}
