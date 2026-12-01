import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getBasketballStandings, getManualFixtures, results as resultsOf, upcoming } from '@/lib/cms/club';
import { FootballNav } from '@/components/team/FootballNav';
import { SeasonSchedule } from '@/components/matches/SeasonSchedule';
import { MatchRow } from '@/components/matches/MatchRow';
import { BasketballStandingsPreview } from '@/components/basketball/StandingsPreview';
import { getSection, getSectionFeed } from '@/lib/sections';
import { InstagramFeedGrid } from '@/components/sections/InstagramFeedGrid';
import { isWydad } from '@/lib/clubs';
import { BASKETBALL_PROGRAMME, DISLOG_LEAGUE, DISLOG_LOGO } from '@/lib/basketball';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'basketball' });
  return { title: t('title') };
}

/**
 * Wydad basketball calendar, laid out like the football one: the season programme by matchday,
 * games to come and results (entered in the admin), and the league table beside them.
 */
export default async function BasketballPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tm, tFootball, tSections] = await Promise.all([
    getTranslations({ locale, namespace: 'basketball' }),
    getTranslations({ locale, namespace: 'matches' }),
    getTranslations({ locale, namespace: 'football' }),
    getTranslations({ locale, namespace: 'sections' }),
  ]);
  const [{ matches, tickets }, standings, feed] = await Promise.all([getManualFixtures('basketball'), getBasketballStandings(), getSectionFeed(getSection('basketball')!)]);
  const fixtures = upcoming(matches);
  const results = resultsOf(matches);
  // Never sell tickets for a game that is over
  const next = fixtures[0];
  const ticketsUrl = next && next.status !== 'finished' ? tickets[next.id] : undefined;

  return (
    <>
      <FootballNav sport="basketball" active="fixtures" />
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5 sm:gap-7">
          {/* The league's logo, as supplied; its name is in the line under the title */}
          <Image src={DISLOG_LOGO.src} alt="" width={DISLOG_LOGO.width} height={DISLOG_LOGO.height} priority className="h-24 w-auto shrink-0 sm:h-28" />
          <div>
            <h1 className="font-condensed text-6xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic sm:text-7xl">{tFootball('fixtures')}</h1>
            <p className="mt-3 font-condensed text-2xl font-bold text-fg">
              {DISLOG_LEAGUE.name} · {t('season')}
            </p>
          </div>
        </div>

        <div className="mt-10">
          <SeasonSchedule
            matches={matches}
            played={standings.find((r) => isWydad(r.team.id))?.played}
            schedule={BASKETBALL_PROGRAMME}
            label={`${DISLOG_LEAGUE.name} ${t('season')}`}
            matchHref={() => undefined}
          />
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-3">
          <div className="min-w-0 space-y-8 lg:col-span-2">
            {fixtures.length > 0 && (
              <section>
                <h2 className="mb-4 font-display text-lg font-bold text-fg">{tm('fixtures')}</h2>
                <div className="space-y-3">
                  {fixtures.map((match) => (
                    <MatchRow key={match.id} match={match} locale={locale} />
                  ))}
                </div>
                {ticketsUrl && (
                  <a
                    href={ticketsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-wydad-logo font-condensed text-lg font-bold uppercase tracking-wide text-white transition-colors hover:bg-wydad-red-hover sm:w-auto sm:px-8"
                  >
                    {t('buy_tickets')}
                    <span className="sr-only"> {t('new_tab')}</span>
                  </a>
                )}
              </section>
            )}

            {results.length > 0 && (
              <section>
                <h2 className="mb-4 font-display text-lg font-bold text-fg">{tm('results')}</h2>
                <div className="space-y-3">
                  {results.map((match) => (
                    <MatchRow key={match.id} match={match} locale={locale} />
                  ))}
                </div>
              </section>
            )}

            {matches.length === 0 && <p className="text-fg-muted">{t('no_game')}</p>}
          </div>

          <aside className="min-w-0">
            <BasketballStandingsPreview rows={standings} />
          </aside>
        </div>

        <div className="mt-16">
          <InstagramFeedGrid feed={feed} title={tSections('latest')} />
        </div>
      </div>
    </>
  );
}
