import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export type FootballTab = 'squad' | 'staff' | 'fixtures' | 'standings' | 'honours';

export type Sport = 'football' | 'espoirs' | 'basketball';

const TABS: Record<Sport, { key: FootballTab; href: string }[]> = {
  football: [
    { key: 'squad', href: '/team' },
    { key: 'staff', href: '/team/staff' },
    { key: 'fixtures', href: '/matches' },
    { key: 'standings', href: '/standings' },
    { key: 'honours', href: '/team/honours' },
  ],
  espoirs: [
    { key: 'squad', href: '/team/espoirs' },
    { key: 'staff', href: '/team/espoirs/staff' },
    { key: 'fixtures', href: '/team/espoirs/fixtures' },
  ],
  basketball: [
    { key: 'squad', href: '/basketball/squad' },
    { key: 'staff', href: '/basketball/staff' },
    { key: 'fixtures', href: '/basketball' },
    { key: 'standings', href: '/basketball/standings' },
    { key: 'honours', href: '/basketball/honours' },
  ],
};

/** The three teams the club presents, each with its own pages */
const TEAMS: { sport: Sport; href: string }[] = [
  { sport: 'football', href: '/team' },
  { sport: 'espoirs', href: '/team/espoirs' },
  { sport: 'basketball', href: '/basketball' },
];

/** Section sub-navigation (psg.fr style): team switch, then squad, staff, fixtures, standings, honours. */
export function FootballNav({ active, sport = 'football' }: { active: FootballTab; sport?: Sport }) {
  const t = useTranslations('football');
  // Espoirs share the football labels
  const tSport = useTranslations(sport === 'basketball' ? 'basketball' : 'football');
  const tBasket = useTranslations('basketball');
  return (
    <div className="border-b border-border bg-surface-secondary/60">
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <div role="group" aria-label={t('team_choice')} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {TEAMS.map((team) => (
            <Link
              key={team.sport}
              href={team.href}
              aria-current={team.sport === sport ? 'true' : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 font-condensed text-sm font-bold uppercase tracking-wide transition-colors ${
                team.sport === sport ? 'bg-wydad-logo text-white' : 'bg-surface text-fg-secondary ring-1 ring-border hover:text-fg'
              }`}
            >
              {team.sport === 'basketball' ? tBasket('section') : t(team.sport === 'football' ? 'first_team' : 'espoirs')}
            </Link>
          ))}
        </div>
        <nav aria-label={tSport('section')} className="no-scrollbar -mx-4 mt-1 overflow-x-auto px-4">
          <ul className="flex gap-6 sm:gap-10">
            {TABS[sport].map((tab) => {
              const on = tab.key === active;
              return (
                <li key={tab.key}>
                  <Link
                    href={tab.href}
                    aria-current={on ? 'page' : undefined}
                    className={`relative block whitespace-nowrap py-3 font-condensed text-xl font-extrabold uppercase tracking-wide transition-colors sm:text-2xl ${
                      on ? 'text-fg' : 'text-fg-muted hover:text-fg'
                    }`}
                  >
                    {t(tab.key)}
                    {on && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-wydad-logo" aria-hidden />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
