import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { NewsArticle } from '@/types';
import { formatDuration, storyHref } from '@/lib/news-layout';
import { RelativeTime } from '@/components/ui/RelativeTime';

export type StoryVariant = 'hero' | 'rail' | 'grid';

/** "11 décembre 2026", in Moroccan time: shown after a week, and until the relative label mounts */
export function longDate(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-MA' : locale === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Casablanca',
  }).format(new Date(iso));
}

const lang = (locale: string) => (locale === 'ar' || locale === 'fr' ? locale : 'en') as 'ar' | 'fr' | 'en';

export function CategoryPill({ label, tone = 'solid' }: { label: string; tone?: 'solid' | 'light' }) {
  return (
    <span
      className={`inline-block max-w-full truncate rounded-full px-2.5 py-1 font-condensed text-[11px] font-bold uppercase leading-none tracking-[0.1em] ${
        tone === 'solid' ? 'bg-wydad-logo text-white' : 'bg-wydad-logo/10 text-wydad-red'
      }`}
    >
      {label}
    </span>
  );
}

/** Cover photo, or the crest on the club red with the category: never a blank or broken image */
function Cover({ story, label, sizes, priority, compact }: { story: NewsArticle; label: string; sizes: string; priority?: boolean; compact?: boolean }) {
  if (!story.cover_image_url) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-wydad-burgundy via-[#7a1218] to-wydad-logo p-2 text-center">
        <Image src="/images/wydad-crest-white.svg" alt="" width={64} height={81} className={compact ? 'h-1/2 w-auto opacity-90' : 'h-1/3 w-auto opacity-90'} />
        {!compact && <span className="font-condensed text-xs font-bold uppercase tracking-[0.14em] text-white/85">{label}</span>}
      </div>
    );
  }
  return (
    <Image
      src={story.cover_image_url}
      alt=""
      fill
      priority={priority}
      loading={priority ? undefined : 'lazy'}
      sizes={sizes}
      className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      style={{ objectPosition: story.cover_position ?? 'center' }}
    />
  );
}

/** Play badge with the length, on stories that carry a video */
function VideoBadge({ story, compact }: { story: NewsArticle; compact?: boolean }) {
  const t = useTranslations('news');
  if (!story.video_url) return null;
  const duration = formatDuration(story.video_duration);
  return (
    <span className={`absolute bottom-2 start-2 inline-flex items-center gap-1.5 rounded-full bg-black/75 text-white ${compact ? 'p-1.5' : 'px-2.5 py-1.5'}`}>
      <svg width={compact ? 10 : 12} height={compact ? 10 : 12} viewBox="0 0 24 24" fill="currentColor" aria-hidden className="rtl:-scale-x-100">
        <path d="M7 4.5v15l12-7.5z" />
      </svg>
      {!compact && duration && <span className="text-xs font-semibold tabular-nums" aria-hidden>{duration}</span>}
      <span className="sr-only">{duration ? t('video_duration', { duration }) : t('video')}</span>
    </span>
  );
}

/**
 * One story, as a single link (no nested links): the hero of layout C, a row of the rail, or a grid
 * card. Curated external items open their source in a new tab.
 */
export function StoryCard({ story, locale, variant, priority, headingLevel = 3 }: { story: NewsArticle; locale: string; variant: StoryVariant; priority?: boolean; headingLevel?: 2 | 3 }) {
  const t = useTranslations('news');
  const label = story.category_label ?? t(story.category);
  const { href, external } = storyHref(story);
  const title = story.title[lang(locale)];
  const H = `h${headingLevel}` as 'h2' | 'h3';
  const date = (
    <RelativeTime
      iso={story.published_at}
      locale={locale}
      fallback={longDate(story.published_at, locale)}
      className={`block text-fg-secondary ${variant === 'hero' ? 'mt-3 text-sm' : 'mt-1.5 text-xs'}`}
    />
  );
  const externalMark = external && (
    <>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ms-1 inline-block align-baseline rtl:-scale-x-100" aria-hidden>
        <path d="M7 17 17 7M8 7h9v9" />
      </svg>
      <span className="sr-only"> ({t('external')})</span>
    </>
  );
  const linkProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  const focus = 'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-wydad-red focus-visible:ring-offset-4 focus-visible:ring-offset-surface';
  const Anchor = ({ className, children }: { className: string; children: React.ReactNode }) =>
    external ? (
      <a href={href} className={`${className} ${focus}`} {...linkProps}>{children}</a>
    ) : (
      <Link href={href} className={`${className} ${focus}`}>{children}</Link>
    );

  if (variant === 'rail') {
    return (
      <Anchor className="group grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-4 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-surface-secondary">
          <Cover story={story} label={label} sizes="120px" compact />
          <VideoBadge story={story} compact />
        </div>
        <div className="min-w-0">
          <CategoryPill label={label} tone="light" />
          <H className="mt-1.5 line-clamp-2 font-semibold leading-snug text-fg transition-colors group-hover:text-wydad-red">
            {title}
            {externalMark}
          </H>
          {date}
        </div>
      </Anchor>
    );
  }

  const hero = variant === 'hero';
  return (
    <Anchor className="group block">
      <div className={`relative overflow-hidden rounded-lg bg-surface-secondary ${hero ? 'aspect-[16/10] sm:aspect-video' : 'aspect-video'}`}>
        <Cover story={story} label={label} priority={priority} sizes={hero ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 1024px) 30vw, (min-width: 768px) 33vw, 100vw'} />
        <VideoBadge story={story} />
      </div>
      <div className={hero ? 'mt-4' : 'mt-3'}>
        <CategoryPill label={label} />
        <H
          className={
            hero
              ? 'mt-2 font-condensed text-3xl font-extrabold uppercase italic leading-[0.95] text-fg transition-colors group-hover:text-wydad-red rtl:not-italic sm:text-4xl lg:text-[2.6rem]'
              : 'mt-2 line-clamp-2 text-lg font-bold leading-snug text-fg transition-colors group-hover:text-wydad-red'
          }
        >
          {title}
          {externalMark}
        </H>
        {date}
      </div>
    </Anchor>
  );
}
