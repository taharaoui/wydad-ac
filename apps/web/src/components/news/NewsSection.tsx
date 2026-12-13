import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { NewsArticle, NewsTabKey } from '@/types';
import { layoutC, tabsWithNews, type LayoutC } from '@/lib/news-layout';
import { StoryCard } from './StoryCard';
import { NewsTabs } from './NewsTabs';

/** Hero and rail side by side (rail under the hero on phones), then the grid */
function Layout({ layout, locale, lead }: { layout: LayoutC; locale: string; lead: boolean }) {
  const { hero, rail, grid } = layout;
  if (!hero) return null;
  return (
    <div>
      <div className={rail.length ? 'grid gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-10' : 'max-w-4xl'}>
        {/* Only the first tab's hero is a priority image: the others are hidden until chosen */}
        <StoryCard story={hero} locale={locale} variant="hero" priority={lead} />
        {rail.length > 0 && (
          <ul className="flex flex-col gap-5 border-t border-border pt-6 lg:border-t-0 lg:pt-0">
            {rail.map((s) => (
              <li key={s.id}>
                <StoryCard story={s} locale={locale} variant="rail" />
              </li>
            ))}
          </ul>
        )}
      </div>
      {grid.length > 0 && (
        <ul className="mt-10 grid gap-8 border-t border-border pt-8 md:grid-cols-3 md:gap-6">
          {grid.map((s) => (
            <li key={s.id}>
              <StoryCard story={s} locale={locale} variant="grid" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Homepage news, layout C: team tabs (only those with stories), a hero (the tab's "À la une" story,
 * else its latest), a rail of the next four and a grid of the next three. Fewer stories, fewer
 * blocks; none at all, a short message.
 */
export function NewsSection({ articles, locale, title }: { articles: NewsArticle[]; locale: string; title?: string }) {
  const t = useTranslations('news');
  const tNav = useTranslations('nav');
  const tabs = tabsWithNews(articles);

  return (
    <section aria-labelledby="home-news">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="home-news" className="font-condensed text-4xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic">
          {title ?? tNav('news')}
        </h2>
        {tabs.length > 0 && (
          <Link
            href="/news"
            className="group/link inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-fg-secondary transition-colors hover:text-wydad-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wydad-red focus-visible:ring-offset-2"
          >
            {t('view_all_long')}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover/link:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover/link:-translate-x-0.5" aria-hidden>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        )}
      </div>

      {tabs.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-6 py-12 text-center text-fg-secondary">{t('empty_home')}</p>
      ) : (
        <NewsTabs
          label={t('tabs_label')}
          param="news"
          panels={tabs.map((tab: NewsTabKey, i) => ({
            key: tab,
            label: t(`tab_${tab}`),
            content: <Layout layout={layoutC(articles, tab)} locale={locale} lead={i === 0} />,
          }))}
        />
      )}
    </section>
  );
}
