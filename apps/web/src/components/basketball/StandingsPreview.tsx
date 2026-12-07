import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { clubShortName, isWydad } from '@/lib/clubs';
import { DISLOG_LEAGUE, DISLOG_LOGO, type BasketballStandingRow } from '@/lib/basketball';
import { TeamCrest } from '@/components/ui/TeamCrest';

/**
 * The basketball league table beside the calendar, in the football preview's style: red title bar,
 * Wydad highlighted. No +/- column in this narrow column: the full table has it. `wide` (the home
 * page, full width) shows the league's logo and name in the bar and lets team names run longer.
 */
export function BasketballStandingsPreview({ rows, wide = false }: { rows: BasketballStandingRow[]; wide?: boolean }) {
  const t = useTranslations('basketball');
  const tm = useTranslations('matches');
  const num = 'px-1 py-2.5 text-center tabular-nums sm:px-2';

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
      <div className="flex items-center justify-between bg-wydad-logo px-4 py-2.5 text-white">
        {wide ? (
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white">
              <Image src={DISLOG_LOGO.src} alt="" width={DISLOG_LOGO.width} height={DISLOG_LOGO.height} className="h-5 w-auto" />
            </span>
            <h3 className="truncate font-condensed text-lg font-bold uppercase tracking-wide">{DISLOG_LEAGUE.name}</h3>
          </div>
        ) : (
          <h2 className="font-condensed text-lg font-bold uppercase tracking-wide">{t('standings')}</h2>
        )}
        <Link href="/basketball/standings" className="group/link inline-flex items-center gap-1 text-xs font-semibold text-white/90 transition-colors hover:text-white">
          {tm('view_all')}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="rtl:rotate-180" aria-hidden>
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-xs font-semibold text-fg-muted">
              <th className="w-10 px-1 py-2 text-center">{tm('pos_short')}</th>
              <th className="px-2 py-2 text-start">{t('team')}</th>
              <th className={num}>{t('played_short')}</th>
              <th className={num}>{t('won_short')}</th>
              <th className={num}>{t('lost_short')}</th>
              <th className={`${num} text-fg`}>{t('points_short')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const wydad = isWydad(r.team.id);
              return (
                <tr key={r.team.id} className={`border-b border-border last:border-0 ${wydad ? 'bg-fg/[0.07]' : ''}`}>
                  <td className="px-1 py-2.5 text-center font-semibold tabular-nums text-fg-secondary">{r.position}</td>
                  <td className="px-2 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <TeamCrest team={r.team} size={22} fallbackClassName="rounded-full bg-surface-secondary text-fg-secondary" />
                      <span className={`max-w-[9rem] truncate text-fg ${wide ? '' : 'lg:max-w-[5rem] xl:max-w-[9rem]'} ${wydad ? 'font-bold' : ''}`}>{clubShortName(r.team)}</span>
                    </div>
                  </td>
                  <td className={`${num} text-fg-secondary`}>{r.played}</td>
                  <td className={`${num} text-fg-secondary`}>{r.won}</td>
                  <td className={`${num} text-fg-secondary`}>{r.lost}</td>
                  <td className={`${num} font-bold text-fg`}>{r.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
