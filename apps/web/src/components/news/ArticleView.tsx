import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import type { NewsArticle } from '@/types';
import { getMatchById } from '@/services/matches';
import { Link } from '@/i18n/navigation';
import { clubShortName } from '@/lib/clubs';
import { LocalKickoff } from '@/components/ui/LocalKickoff';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { sanitizeArticleHtml } from '@/lib/editorial/sanitize';
import { videoEmbedUrl } from '@/lib/video-embed';
import { storyHref } from '@/lib/news-layout';
import { StoryCard, longDate } from './StoryCard';
import { ShareBar } from './ShareBar';

export interface ArticleExtras {
  /** Absolute address of the page, for the share buttons */
  url?: string;
  /** "À lire aussi": three stories of the same category, else of the same tab, else the latest */
  related?: NewsArticle[];
  /** Older and newer story of the same category */
  previous?: NewsArticle | null;
  next?: NewsArticle | null;
}

const lang = (locale: string) => (locale === 'ar' ? 'ar' : locale === 'fr' ? 'fr' : 'en') as 'ar' | 'fr' | 'en';

/** Linked match: score, scorers and a link to the match centre */
async function MatchCard({ matchId, locale }: { matchId: string; locale: string }) {
  const match = await getMatchById(matchId);
  if (!match) return null;
  const t = await getTranslations({ locale, namespace: 'news' });
  const tMatches = await getTranslations({ locale, namespace: 'matches' });
  const goals = (match.events ?? []).filter((e) => e.type === 'goal' || e.type === 'penalty_scored' || e.type === 'own_goal');
  return (
    <aside aria-labelledby="article-match" className="mt-12 border-t border-border pt-8">
      <h2 id="article-match" className="font-condensed text-sm font-bold uppercase tracking-[0.14em] text-fg-secondary">{t('related_match')}</h2>
      <Link href={`/matches/${match.id}`} className="group mt-4 block rounded-lg bg-surface-secondary p-5 transition-colors hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wydad-red">
        <p className="font-condensed text-sm font-bold uppercase tracking-wide text-fg-secondary">
          Botola Pro{match.matchday ? ` · ${tMatches('matchday')} ${match.matchday}` : ''}
        </p>
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3" dir="ltr">
          {[match.home_team, null, match.away_team].map((team, i) =>
            team ? (
              <div key={team.id} className="flex flex-col items-center gap-2 text-center">
                <TeamCrest team={team} size={48} fallbackClassName="rounded-full bg-border text-fg" />
                <span className="font-condensed text-lg font-bold uppercase leading-none text-fg">{clubShortName(team)}</span>
              </div>
            ) : (
              <span key={i} className="font-condensed text-4xl font-extrabold tabular-nums text-fg">
                {match.score_home ?? '-'}<span className="mx-1.5 text-fg-secondary">-</span>{match.score_away ?? '-'}
              </span>
            ),
          )}
        </div>
        {goals.length > 0 && (
          <ul className="mt-4 space-y-1 border-t border-border pt-3 text-sm text-fg-secondary">
            {goals.map((g) => (
              <li key={g.id} className="flex justify-between gap-3">
                <span>{g.player_name}{g.type === 'penalty_scored' ? ` (${t('penalty')})` : ''}</span>
                <span className="tabular-nums text-fg-secondary">{g.minute}&apos;</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-fg-secondary"><LocalKickoff iso={match.kickoff} locale={locale} kind="long" /></p>
        <span className="mt-3 flex items-center justify-between font-condensed text-lg font-bold uppercase text-fg group-hover:text-wydad-red">
          {t('match_centre')}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="rtl:rotate-180" aria-hidden>
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </span>
      </Link>
    </aside>
  );
}

/**
 * An article, laid out like a newspaper story: category, serif headline, standfirst, byline and dates,
 * the lead image (or video) with its caption and credit, then the text in one reading column.
 * Also used by the admin preview (drafts included), which passes no extras.
 */
export async function ArticleView({ article, locale, extras = {} }: { article: NewsArticle; locale: string; extras?: ArticleExtras }) {
  const t = await getTranslations({ locale, namespace: 'news' });
  const l = lang(locale);
  const title = article.title[l];
  const standfirst = article.excerpt[l];
  const alt = article.cover_alt || title;
  const category = article.category_label ?? t(article.category);
  const embed = videoEmbedUrl(article.video_url);
  const edited = article.edited_at && new Date(article.edited_at).getTime() - new Date(article.published_at).getTime() > 60_000 ? article.edited_at : undefined;
  const paragraphs = article.body[l].split(/(?:\r?\n\s*){2,}/).filter(Boolean);

  const lead = embed ? (
    <figure className="mt-10">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
        <iframe
          src={embed}
          title={t('video_title', { title })}
          className="absolute inset-0 h-full w-full"
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      {article.cover_caption && <figcaption className="mt-3 text-sm leading-snug text-fg-secondary">{article.cover_caption}</figcaption>}
    </figure>
  ) : article.cover_image_url ? (
    <figure className="mt-10">
      <div className="overflow-hidden rounded-lg bg-surface-secondary">
        {article.cover_mobile_url && (
          <div className="relative aspect-[4/5] sm:hidden">
            <Image src={article.cover_mobile_url} alt={alt} fill priority sizes="100vw" className="object-cover" />
          </div>
        )}
        <div className={`relative aspect-video ${article.cover_mobile_url ? 'hidden sm:block' : ''}`}>
          <Image
            src={article.cover_image_url}
            alt={alt}
            fill
            priority
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="object-cover"
            style={{ objectPosition: article.cover_position ?? 'center' }}
          />
        </div>
      </div>
      {(article.cover_caption || article.cover_credit) && (
        <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-sm leading-snug">
          {article.cover_caption && <span className="text-fg-secondary">{article.cover_caption}</span>}
          {article.cover_credit && <span className="text-xs uppercase tracking-wide text-fg-secondary">{t('photo_credit', { credit: article.cover_credit })}</span>}
        </figcaption>
      )}
    </figure>
  ) : null;

  const nav = [
    extras.previous && { story: extras.previous, label: t('previous_story'), arrow: '←', rel: 'prev', align: 'text-start' },
    extras.next && { story: extras.next, label: t('next_story'), arrow: '→', rel: 'next', align: 'text-end' },
  ].filter(Boolean) as { story: NewsArticle; label: string; arrow: string; rel: string; align: string }[];

  return (
    <article data-article lang={article.language ?? locale} className="px-4 pb-20 pt-10 sm:px-6 lg:px-8 lg:pt-16">
      <header className="mx-auto max-w-[680px]">
        <Link
          href={article.tab ? `/news?tab=${article.tab}` : '/news'}
          className="font-condensed text-sm font-bold uppercase tracking-[0.14em] text-wydad-red hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wydad-red focus-visible:ring-offset-2"
        >
          {category}
        </Link>
        <h1 className="mt-4 break-words font-serif text-[2.5rem] font-semibold leading-[1.05] tracking-tight text-fg [overflow-wrap:anywhere] sm:text-5xl lg:text-[3.4rem]">{title}</h1>
        {standfirst && <p className="mt-5 text-xl leading-snug text-fg-secondary [overflow-wrap:anywhere] sm:text-[1.4rem]">{standfirst}</p>}
        <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-4 text-sm text-fg-secondary">
          <span className="font-semibold text-fg">{t('by', { name: article.author || t('byline_default') })}</span>
          <span aria-hidden className="text-fg-secondary">·</span>
          <time dateTime={article.published_at}>{t('published_on', { date: longDate(article.published_at, locale) })}</time>
          {edited && (
            <>
              <span aria-hidden className="text-fg-secondary">·</span>
              <time dateTime={edited}>{t('updated_on', { date: longDate(edited, locale) })}</time>
            </>
          )}
          <span aria-hidden className="text-fg-secondary">·</span>
          <span>{t('reading_time', { minutes: article.read_time_minutes })}</span>
        </div>
      </header>

      {lead && <div className="mx-auto max-w-5xl">{lead}</div>}

      <div className="mx-auto max-w-[680px]">
        {extras.url && (
          <div className="mt-8">
            <ShareBar url={extras.url} title={title} />
          </div>
        )}

        {article.body_html ? (
          // Sanitised on save (allow-list of tags) and again when read
          <div data-article-body className="article-body article-editorial mt-10" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(article.body_html) }} />
        ) : (
          <div data-article-body className="article-body article-editorial mt-10">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}

        {article.match_id && <MatchCard matchId={article.match_id} locale={locale} />}

        {extras.url && (
          <div className="mt-12 border-t border-border pt-6">
            <ShareBar url={extras.url} title={title} />
          </div>
        )}

        {nav.length > 0 && (
          <nav aria-label={`${t('previous_story')} / ${t('next_story')}`} className="mt-10 grid gap-4 sm:grid-cols-2">
            {nav.map(({ story, label, arrow, rel, align }) => {
              const { href, external } = storyHref(story);
              const inner = (
                <>
                  <span className="text-xs font-semibold uppercase tracking-wide text-fg-secondary">
                    {rel === 'prev' && <span aria-hidden className="me-1 inline-block rtl:rotate-180">{arrow}</span>}
                    {label}
                    {rel === 'next' && <span aria-hidden className="ms-1 inline-block rtl:rotate-180">{arrow}</span>}
                  </span>
                  <span className="mt-1 line-clamp-2 block font-semibold leading-snug text-fg group-hover:text-wydad-red">{story.title[l]}</span>
                </>
              );
              const cls = `group block rounded-lg border border-border p-4 transition-colors hover:border-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wydad-red ${align} ${rel === 'next' ? 'sm:col-start-2' : ''}`;
              return external ? (
                <a key={rel} href={href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
              ) : (
                <Link key={rel} href={href} rel={rel} className={cls}>{inner}</Link>
              );
            })}
          </nav>
        )}
      </div>

      {extras.related && extras.related.length > 0 && (
        <section aria-labelledby="read-also" className="mx-auto mt-16 max-w-5xl border-t border-border pt-10">
          <h2 id="read-also" className="font-condensed text-3xl font-extrabold uppercase italic text-fg rtl:not-italic">{t('read_also')}</h2>
          <ul className="mt-6 grid gap-8 md:grid-cols-3 md:gap-6">
            {extras.related.map((s) => (
              <li key={s.id}>
                <StoryCard story={s} locale={locale} variant="grid" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
