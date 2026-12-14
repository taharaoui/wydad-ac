import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getStandings, getRecentMatches, getMatchById } from '@/services/matches';
import { getHomeFeed, hasPicture } from '@/lib/feed';
import { BotolaRecordCard } from '@/components/home/BotolaRecordCard';
import { GoldShowcase } from '@/components/home/GoldShowcase';
import { MuseumShowcase } from '@/components/home/MuseumShowcase';
import { StandingsPreview } from '@/components/home/StandingsPreview';
import { StandingsSlider } from '@/components/home/StandingsSlider';
import { BasketballStandingsPreview } from '@/components/basketball/StandingsPreview';
import { DISLOG_LOGO } from '@/lib/basketball';
import { NewsSection } from '@/components/news/NewsSection';
import { getLatestNews } from '@/services/news';
import { NewsletterBand } from '@/components/newsletter/NewsletterBand';
import { HeroSection } from '@/components/home/HeroSection';
import { FixturesCarousel } from '@/components/home/FixturesCarousel';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { featuredTitle, getBrandProducts, getFeaturedCollection } from '@/lib/brand-store';
import { BrandRail } from '@/components/home/BrandRail';
import { InstagramStories } from '@/components/home/InstagramStories';
import { TeamsHub } from '@/components/home/TeamsHub';
import { getInstagram } from '@/lib/instagram';
import { getBasketballStandings, getManualFixtures, homeFixtureItems } from '@/lib/cms/club';
import { getHomeSections } from '@/lib/cms/site';
import type { HomeSectionKey } from '@/lib/site-defaults';
import type { ReactNode } from 'react';
import { MatchAutoRefresh } from '@/components/matches/MatchAutoRefresh';

/**
 * The same space above every section after the standings, whatever the order set in the admin: one
 * rhythm down the page (news, teams, honours, brand, Gold, Instagram), the newsletter closing it.
 */
const SECTION_GAP = 'pt-16 sm:pt-20 lg:pt-24';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const tMatches = await getTranslations({ locale, namespace: 'matches' });

  const featured = getFeaturedCollection();
  const [standings, basketballStandings, feed, recentMatches, brandProducts, instagram, basketball, sections, articles] = await Promise.all([
    getStandings(),
    getBasketballStandings(),
    getHomeFeed(9, locale),
    getRecentMatches(8),
    getBrandProducts(featured.handle),
    getInstagram(),
    getManualFixtures('basketball'),
    getHomeSections(locale),
    // Layout C needs enough stories to fill each tab's hero, rail and grid
    getLatestNews(60, locale),
  ]);

  // Calendar: football from the feed, and basketball (always its last three results)
  const fixtureItems = homeFixtureItems(recentMatches, basketball);

  // Next Wydad kick-off, for the countdown
  const upcoming = recentMatches
    .filter((m) => m.status === 'scheduled' || m.status === 'live')
    .sort((a, b) => a.kickoff.localeCompare(b.kickoff));

  // Hero: the three latest news items with a picture (article, YouTube video or Facebook post), so a
  // new upload or post leads it as soon as it appears; match reports bring their scoreline
  const heroItems = await Promise.all(
    feed
      .filter(hasPicture)
      // An article marked "featured" in the newsroom leads the hero
      .sort((a, b) => Number(b.kind === 'article' && !!b.article.featured) - Number(a.kind === 'article' && !!a.article.featured))
      .slice(0, 3)
      .map(async (item) => {
        const matchId = item.kind === 'article' ? item.article.match_id : undefined;
        const match = matchId ? recentMatches.find((m) => m.id === matchId) ?? (await getMatchById(matchId)) ?? undefined : undefined;
        return { ...item, match };
      }),
  );


  // Each section the CMS can show, hide, reorder or retitle (home_sections)
  const render: Record<HomeSectionKey, (title?: string) => ReactNode> = {
    // Shown as long as one sport has games, even when the football feed is empty
    fixtures: (title) =>
      fixtureItems.length > 0 && <FixturesCarousel title={title} items={fixtureItems} nextMatch={upcoming[0]} extra={<BotolaRecordCard />} />,
    // Left out while the table can't be had (no demo table)
    standings: (title) => (standings.length > 0 || basketballStandings.length > 0) && (
      <ScrollReveal delay={100}>
        <section className="pt-12 min-w-0">
          {/* Botola first; a button (or a swipe) slides to the basketball table, when there is one */}
          {standings.length === 0 ? (
            <BasketballStandingsPreview rows={basketballStandings} wide />
          ) : basketballStandings.length > 0 ? (
            <StandingsSlider
              label={tMatches('standings_tabs')}
              slides={[
                {
                  key: 'football',
                  label: tMatches('football_tag'),
                  logo: { src: '/competitions/botola-pro-emblem.svg', width: 13, height: 13 },
                  content: <StandingsPreview standings={standings} title={title} />,
                },
                {
                  key: 'basketball',
                  label: tMatches('basketball_tag'),
                  logo: DISLOG_LOGO,
                  content: <BasketballStandingsPreview rows={basketballStandings} wide />,
                },
              ]}
            />
          ) : (
            <StandingsPreview standings={standings} title={title} />
          )}
        </section>
      </ScrollReveal>
    ),
    // The brand's products, then the Gold Membership showcase (same card film as the membership page)
    brand: (title) => (
      <>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal delay={100}>
            <div className={SECTION_GAP}>
              <BrandRail
                products={brandProducts}
                title={featuredTitle(featured, title)}
                collection={{ name: featured.name, url: featured.url }}
              />
            </div>
          </ScrollReveal>
        </div>
        <ScrollReveal delay={100}>
          <div className={SECTION_GAP}>
            <GoldShowcase locale={locale} />
          </div>
        </ScrollReveal>
      </>
    ),
    news: (title) => (
      <ScrollReveal delay={150}>
        <section className={SECTION_GAP}>
          <NewsSection articles={articles} locale={locale} title={title} />
        </section>
      </ScrollReveal>
    ),
    // The Palmarès: the museum photo and the club's titles
    museum: (title) => (
      <ScrollReveal delay={100}>
        <div className={SECTION_GAP}>
          <MuseumShowcase locale={locale} title={title} />
        </div>
      </ScrollReveal>
    ),
    teams: (title) => (
      <ScrollReveal delay={100}>
        <div className={SECTION_GAP}>
          <TeamsHub title={title} />
        </div>
      </ScrollReveal>
    ),
    // Last section before the footer by default; the section above it ends with pb-16, so the band
    // has the same 4rem above and below
    newsletter: (title) => (
      <ScrollReveal delay={100}>
        <div className="pb-16">
          <NewsletterBand locale={locale} source="home" title={title} />
        </div>
      </ScrollReveal>
    ),
    instagram: (title) => (
      <ScrollReveal delay={100}>
        <div className={`${SECTION_GAP} pb-16`}>
          <InstagramStories profile={instagram.profile} posts={instagram.posts} title={title} />
        </div>
      </ScrollReveal>
    ),
  };

  return (
    <div>
      {/* 1. Hero — full-bleed, outside the container */}
      {/* Score refresh at kick-off, half-time and full time of the next Wydad game */}
      {upcoming[0] && <MatchAutoRefresh kickoff={upcoming[0].kickoff} finished={false} />}
      {/* The hero leads with news; the page's title is the club's name, for screen readers and search */}
      <h1 className="sr-only">{tCommon('club_name')}</h1>
      <HeroSection items={heroItems} locale={locale} />

      {sections.map(({ key, title }) => (
        <HomeBlock key={key} id={key}>
          {render[key](title)}
        </HomeBlock>
      ))}
    </div>
  );
}

/** The fixtures strip is full-bleed; the other sections sit in the page container */
function HomeBlock({ id, children }: { id: HomeSectionKey; children: ReactNode }) {
  if (id === 'fixtures') return <>{children}</>;
  // The Gold showcase under the brand is full-bleed: only the rail sits in the container
  if (id === 'brand') return <>{children}</>;
  if (id === 'museum') return <>{children}</>;
  return <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>;
}
