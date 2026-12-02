import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getStaff } from '@/lib/cms/club';
import { FootballNav } from '@/components/team/FootballNav';
import { StaffDirectory } from '@/components/team/StaffDirectory';
import { PendingNotice } from '@/components/basketball/SectionPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'football' });
  return { title: `${t('staff')} · ${t('espoirs')}` };
}

/** Espoirs (U25) staff, as published in the CMS (staff members of the "espoirs" team) */
export default async function EspoirsStaffPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'football' });
  const lang = (locale === 'ar' || locale === 'fr' ? locale : 'en') as 'ar' | 'fr' | 'en';
  const staff = await getStaff('espoirs');

  return (
    <div>
      <FootballNav sport="espoirs" active="staff" />
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <h1 className="font-condensed text-6xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic sm:text-7xl">{t('staff')}</h1>
        <p className="mt-3 font-condensed text-2xl font-bold text-fg">
          {t('espoirs')} · {t('season')}
        </p>
        <div className="mt-12">{staff.length ? <StaffDirectory members={staff} lang={lang} /> : <PendingNotice text={t('espoirs_staff_pending')} />}</div>
      </div>
    </div>
  );
}
