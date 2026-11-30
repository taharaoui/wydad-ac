import { getTranslations, setRequestLocale } from 'next-intl/server';
import { isWydad } from '@/lib/clubs';
import { DISLOG_LEAGUE, DISLOG_LOGO, formatDiff, standingDiff } from '@/lib/basketball';
import { getBasketballStandings } from '@/lib/cms/club';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { PendingNotice, SectionPage } from '@/components/basketball/SectionPage';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'basketball' });
  return { title: `${t('standings')} · ${t('title')}` };
}

export default async function BasketballStandingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'basketball' });
  // Entered in the admin (Supabase), else the table bundled in lib/basketball.ts
  const rows = await getBasketballStandings();
  const num = 'px-2 py-3 text-center tabular-nums';
  // The +/- column shows once a row has a difference; a row without one shows "—"
  const showDiff = rows.some((r) => standingDiff(r) != null);

  return (
    <SectionPage active="standings" title={t('standings')} season={`${DISLOG_LEAGUE.name} · ${t('season')}`} logo={DISLOG_LOGO}>
      {rows.length === 0 ? (
        <PendingNotice text={t('standings_pending')} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                <th className="w-12 px-3 py-3 text-center">#</th>
                <th className="px-3 py-3 text-start">{t('team')}</th>
                <th className={num}>{t('played_short')}</th>
                <th className={num}>{t('won_short')}</th>
                <th className={num}>{t('lost_short')}</th>
                {showDiff && <th className={num}>+/-</th>}
                <th className={num}>{t('points_short')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.team.id} className={`border-b border-border last:border-0 ${isWydad(r.team.id) ? 'bg-wydad-red/[0.06] font-semibold' : ''}`}>
                  <td className="px-3 py-3 text-center tabular-nums">{r.position}</td>
                  <td className="px-3 py-3">
                    <span className="flex items-center gap-2.5">
                      <TeamCrest team={r.team} size={24} fallbackClassName="rounded-full bg-surface-secondary text-fg" />
                      {r.team.name}
                    </span>
                  </td>
                  <td className={num}>{r.played}</td>
                  <td className={num}>{r.won}</td>
                  <td className={num}>{r.lost}</td>
                  {showDiff && <td className={num} dir="ltr">{formatDiff(standingDiff(r))}</td>}
                  <td className={`${num} font-bold`}>{r.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionPage>
  );
}
