import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FootballNav } from '@/components/team/FootballNav';
import { HonoursMuseum } from '@/components/museum/HonoursMuseum';
import type { Lang } from '@/lib/palmares';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'football' });
  return { title: t('honours') };
}

/** The honours museum under the first team's tabs (the same visit as /club/honours) */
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
      <HonoursMuseum lang={lang} />
    </div>
  );
}
