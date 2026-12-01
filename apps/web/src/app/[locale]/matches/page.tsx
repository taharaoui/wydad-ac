import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FootballNav } from '@/components/team/FootballNav';
import { SeasonSchedule } from '@/components/matches/SeasonSchedule';
import { getMatches, getStandings } from '@/services/matches';
import { StandingsPreview } from '@/components/home/StandingsPreview';
import { BOTOLA_LOGO, isWydad } from '@/lib/clubs';
import { MatchRow } from '@/components/matches/MatchRow';

export default async function MatchesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'matches' });
  const tFootball = await getTranslations({ locale, namespace: 'football' });

  const [matches, standings] = await Promise.all([
    getMatches(),
    getStandings(),
  ]);

  const results = matches.filter(m => m.status === 'finished').sort(
    (a, b) => new Date(b.kickoff).getTime() - new Date(a.kickoff).getTime()
  );
  const fixtures = matches.filter(m => m.status === 'scheduled' || m.status === 'live').sort(
    (a, b) => new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime()
  );

  return (
    <>
    <FootballNav active="fixtures" />
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <div className="flex items-center gap-5 sm:gap-7">
        {/* The league's logo, as supplied; its name is in the line beside the season grid */}
        <Image src={BOTOLA_LOGO.src} alt="" width={BOTOLA_LOGO.width} height={BOTOLA_LOGO.height} priority className="h-24 w-auto shrink-0 sm:h-28" />
        <div>
          <h1 className="font-condensed text-6xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic sm:text-7xl">
            {tFootball('fixtures')}
          </h1>
          <p className="mt-3 font-condensed text-2xl font-bold text-fg">{tFootball('season')}</p>
        </div>
      </div>

      <div className="mt-10">
        <SeasonSchedule matches={matches} played={standings.find((r) => isWydad(r.team.id))?.played} />
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-3">
        {/* Main column: fixtures + results */}
        <div className="min-w-0 space-y-8 lg:col-span-2">
          {/* Fixtures */}
          {fixtures.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-lg font-bold text-fg">
                {t('fixtures')}
              </h2>
              <div className="space-y-3">
                {fixtures.map(match => (
                  <MatchRow key={match.id} match={match} locale={locale} href={`/matches/${match.id}`} />
                ))}
              </div>
            </section>
          )}

          {/* Results */}
          {results.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-lg font-bold text-fg">
                {t('results')}
              </h2>
              <div className="space-y-3">
                {results.map(match => (
                  <MatchRow key={match.id} match={match} locale={locale} href={`/matches/${match.id}`} />
                ))}
              </div>
            </section>
          )}

          {matches.length === 0 && (
            <p className="text-fg-muted">{t('no_matches')}</p>
          )}
        </div>

        {/* Sidebar: standings */}
        <aside className="min-w-0">
          <StandingsPreview standings={standings} />
        </aside>
      </div>
    </div>
    </>
  );
}
