import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getCmsSquad } from '@/lib/cms/club';
import { ESPOIRS_GROUND, ESPOIRS_SQUAD } from '@/lib/espoirs';
import { ESPOIRS_TEAM_SLUG } from '@/lib/site-defaults';
import { FootballNav } from '@/components/team/FootballNav';
import { SquadGrid, type SquadPlayer } from '@/components/team/SquadGrid';
import type { Position } from '@/types';
import { PendingNotice } from '@/components/basketball/SectionPage';

const POSITION_ORDER = ['goalkeeper', 'defender', 'midfielder', 'forward'] as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'football' });
  return { title: `${t('squad')} · ${t('espoirs')}` };
}

/** Wydad AC Espoir (U25) squad: the players entered in the CMS, else the eight TheStatsAPI listed on 1 Dec 2026 (lib/espoirs) */
export default async function EspoirsSquadPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'football' });

  const cms: SquadPlayer[] = (await getCmsSquad({ team: ESPOIRS_TEAM_SLUG })).map((p) => ({
    id: p.id,
    name: locale === 'ar' && p.name_ar ? p.name_ar : p.name,
    number: p.number,
    position: (POSITION_ORDER as readonly string[]).includes(p.position ?? '') ? (p.position as Position) : null,
    photo: p.photo,
    profile: false,
  }));
  const fromApi = cms.length === 0;
  const squad: SquadPlayer[] = fromApi ? ESPOIRS_SQUAD.map(({ id, name, number, position }) => ({ id, name, number, position, profile: false })) : cms;
  const tPos = await getTranslations({ locale, namespace: 'header' });
  const dateLocale = locale === 'ar' ? 'ar-MA' : locale === 'fr' ? 'fr-FR' : 'en-GB';
  const country = new Intl.DisplayNames([locale], { type: 'region' });
  const birth = (d: string) => new Intl.DateTimeFormat(dateLocale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
  const rank = (p: SquadPlayer) => (p.position ? POSITION_ORDER.indexOf(p.position) : POSITION_ORDER.length);
  const players = squad.sort((a, b) => rank(a) - rank(b) || (a.number ?? 999) - (b.number ?? 999));

  return (
    <div>
      <FootballNav sport="espoirs" active="squad" />
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <h1 className="font-condensed text-6xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic sm:text-7xl">{t('squad')}</h1>
        <p className="mt-3 font-condensed text-2xl font-bold text-fg">
          {t('espoirs')} · {t('season')}
        </p>
        <p className="mt-2 text-fg-secondary">{t('espoirs_ground', ESPOIRS_GROUND)}</p>
        <div className="mt-12">{players.length ? <SquadGrid players={players} /> : <PendingNotice text={t('espoirs_squad_pending')} />}</div>

        {fromApi && (
          <section aria-labelledby="espoirs-details" className="mt-16">
            <h2 id="espoirs-details" className="font-condensed text-3xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic">
              {t('espoirs_details')}
            </h2>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-surface">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                    {(['player', 'position', 'birth', 'nationality', 'height'] as const).map((k) => (
                      <th key={k} className="px-4 py-3 text-start">{t(`espoirs_${k}`)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ESPOIRS_SQUAD.map((p) => (
                    <tr key={p.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3 font-semibold text-fg">{p.name}</td>
                      <td className="px-4 py-3">{p.position ? tPos(`pos_${p.position}`) : '—'}</td>
                      <td className="px-4 py-3">{p.birthDate ? birth(p.birthDate) : '—'}</td>
                      <td className="px-4 py-3">{p.nationality ? country.of(p.nationality) : '—'}</td>
                      <td className="px-4 py-3" dir="ltr">{p.heightCm ? `${p.heightCm} cm` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-fg-muted">{t('espoirs_source')}</p>
          </section>
        )}
      </div>
    </div>
  );
}
