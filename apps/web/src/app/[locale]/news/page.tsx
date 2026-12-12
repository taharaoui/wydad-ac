import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { locales } from '@/i18n/config';
import type { NewsTabKey } from '@/types';
import { getLatestNews } from '@/services/news';
import { cmsNewsPage } from '@/lib/cms/news';
import { isNewsTab, tabsWithNews } from '@/lib/news-layout';
import { absoluteUrl } from '@/lib/locale-url';
import { StoryCard } from '@/components/news/StoryCard';

const PER_PAGE = 12;

type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ tab?: string; page?: string }> };

/** ?tab=football&page=2, with the defaults left out */
function query(tab: NewsTabKey, page: number) {
  const q = new URLSearchParams();
  if (tab !== 'all') q.set('tab', tab);
  if (page > 1) q.set('page', String(page));
  const s = q.toString();
  return s ? `?${s}` : '';
}

async function read(searchParams: Params['searchParams']) {
  const sp = await searchParams;
  const tab: NewsTabKey = isNewsTab(sp.tab) ? sp.tab : 'all';
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  return { tab, page };
}

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const { locale } = await params;
  const { tab, page } = await read(searchParams);
  const t = await getTranslations({ locale, namespace: 'news' });
  const section = tab === 'all' ? t('page_title') : `${t('page_title')} · ${t(`tab_${tab}`)}`;
  const path = `/news${query(tab, page)}`;
  return {
    title: page > 1 ? `${section} · ${t('page_short', { page })}` : section,
    description: t('page_description'),
    alternates: {
      canonical: absoluteUrl(locale, path),
      languages: Object.fromEntries(locales.map((l) => [l, absoluteUrl(l, path)])),
    },
    openGraph: { title: section, description: t('page_description'), url: absoluteUrl(locale, path) },
  };
}

/**
 * The news listing: team tabs (those with stories), then 12 stories a page, newest first. The tab's
 * "À la une" story opens page 1 and is not repeated further down. Rendered on the server.
 */
export default async function NewsPage({ params, searchParams }: Params) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { tab, page } = await read(searchParams);
  const t = await getTranslations({ locale, namespace: 'news' });

  const [recent, result] = await Promise.all([getLatestNews(200, locale), cmsNewsPage(locale, tab, page, PER_PAGE)]);
  const tabs = tabsWithNews(recent);
  const pages = Math.max(1, Math.ceil(result.total / PER_PAGE));
  if (page > pages) notFound();

  const stories = [...(result.pinned ? [result.pinned] : []), ...result.items];
  const [lead, ...rest] = page === 1 ? stories : [null, ...stories];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      <h1 className="font-condensed text-6xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic sm:text-8xl">{t('page_title')}</h1>

      {tabs.length > 1 && (
        <nav aria-label={t('tabs_label')} className="no-scrollbar -mx-4 mt-8 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <ul className="flex gap-2">
            {tabs.map((key) => {
              const current = key === tab;
              return (
                <li key={key} className="shrink-0">
                  <Link
                    href={`/news${query(key, 1)}`}
                    aria-current={current ? 'page' : undefined}
                    className={`inline-block whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wydad-red focus-visible:ring-offset-2 ${
                      current ? 'border-fg bg-fg text-surface' : 'border-border text-fg-secondary hover:border-fg hover:text-fg'
                    }`}
                  >
                    {t(`tab_${key}`)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {stories.length === 0 ? (
        <p className="mt-12 rounded-lg border border-dashed border-border px-6 py-12 text-center text-fg-secondary">
          {tab === 'all' ? t('empty_home') : t('empty_tab')}
        </p>
      ) : (
        <>
          {lead && (
            <div className="mt-10 max-w-4xl">
              <StoryCard story={lead} locale={locale} variant="hero" priority headingLevel={2} />
            </div>
          )}
          {rest.length > 0 && (
            <ul className={`grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 ${lead ? 'mt-12 border-t border-border pt-10' : 'mt-10'}`}>
              {rest.map((s) => s && (
                <li key={s.id}>
                  <StoryCard story={s} locale={locale} variant="grid" headingLevel={2} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {pages > 1 && (
        <nav aria-label={t('pagination')} className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          {page > 1 ? (
            <Link href={`/news${query(tab, page - 1)}`} rel="prev" className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-fg hover:border-fg">
              <span aria-hidden className="inline-block rtl:rotate-180">←</span> {t('previous_page')}
            </Link>
          ) : <span />}
          <p className="text-sm text-fg-secondary">{t('page_n', { page, pages })}</p>
          {page < pages ? (
            <Link href={`/news${query(tab, page + 1)}`} rel="next" className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-fg hover:border-fg">
              {t('next_page')} <span aria-hidden className="inline-block rtl:rotate-180">→</span>
            </Link>
          ) : <span />}
        </nav>
      )}
    </div>
  );
}
