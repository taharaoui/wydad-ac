import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ArrowDownIcon } from './icons';

/**
 * Editorial preview of the world the stores carry, from photographs the site already has. Not a
 * catalogue: no product, price or purchase button until the club supplies the collection.
 */
const PHOTOS = {
  // WAC Official Brand campaign (public/images/brand/hero-desktop.jpg), cropped to the people only
  colours: { src: '/images/store/wydad-tees.webp', width: 753, height: 941, position: '50% 15%' },
  // The club's headquarters (also on /club)
  history: { src: '/images/club/complexe-benjelloun.webp', width: 1440, height: 810, position: '50% 62%' },
  // @wacofficiel post, 22 Oct 2026 snapshot (lib/instagram.ts)
  passion: { src: '/images/instagram/Dezwku2ljP0.jpg', width: 600, height: 800, position: '50% 74%' },
} as const;

function Caption({ children }: { children: string }) {
  return (
    <span className="absolute bottom-0 start-0 bg-surface px-3.5 py-2 font-condensed text-sm font-bold uppercase tracking-[0.14em] text-fg sm:text-base">
      {children}
    </span>
  );
}

const tile = 'group relative overflow-hidden bg-wydad-burgundy';
const photo = 'object-cover transition-transform duration-[1200ms] ease-out can-hover:group-hover:scale-[1.04] motion-reduce:transition-none';

export function StoreExperience({ locatorId }: { locatorId: string }) {
  const t = useTranslations('store');

  return (
    <section aria-labelledby="store-experience-title" className="bg-surface-secondary">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h2
              id="store-experience-title"
              className="text-balance font-condensed text-5xl font-extrabold uppercase italic leading-[0.92] text-fg rtl:not-italic rtl:leading-tight sm:text-7xl"
            >
              {t('experience_title')}
            </h2>
            <p className="mt-4 text-lg text-fg-secondary sm:text-xl">{t('experience_text')}</p>
          </div>
          <p className="inline-flex items-center gap-2.5 self-start border border-fg/70 px-3.5 py-2 font-condensed text-sm font-bold uppercase tracking-[0.16em] text-fg lg:self-auto">
            <span className="h-1.5 w-1.5 bg-wydad-logo" aria-hidden />
            {t('experience_soon')}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-14 lg:grid-cols-12 lg:grid-rows-[340px_300px]">
          <figure className={`${tile} col-span-2 aspect-[4/5] sm:aspect-[4/3] lg:col-span-5 lg:row-span-2 lg:aspect-auto`}>
            <Image
              src={PHOTOS.colours.src}
              alt={t('experience_colours_alt')}
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              style={{ objectPosition: PHOTOS.colours.position }}
              className={photo}
            />
            <Caption>{t('experience_colours')}</Caption>
          </figure>

          <figure className={`${tile} col-span-2 aspect-[16/10] lg:col-span-7 lg:aspect-auto`}>
            <Image
              src={PHOTOS.history.src}
              alt={t('experience_history_alt')}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              style={{ objectPosition: PHOTOS.history.position }}
              className={photo}
            />
            <Caption>{t('experience_history')}</Caption>
          </figure>

          <figure className={`${tile} aspect-square lg:col-span-4 lg:aspect-auto`}>
            <Image
              src={PHOTOS.passion.src}
              alt={t('experience_passion_alt')}
              fill
              sizes="(min-width: 1024px) 33vw, 50vw"
              style={{ objectPosition: PHOTOS.passion.position }}
              className={photo}
            />
            <Caption>{t('experience_passion')}</Caption>
          </figure>

          {/* Until the collection is online, the way to it is the stores */}
          <div className="relative flex aspect-square flex-col justify-between overflow-hidden bg-wydad-logo p-3.5 text-white sm:p-6 lg:col-span-3 lg:aspect-auto">
            <Image
              src="/images/wydad-crest-white.svg"
              alt=""
              width={220}
              height={280}
              aria-hidden
              className="pointer-events-none absolute -bottom-8 -end-8 h-[85%] w-auto opacity-[0.12]"
            />
            <p className="relative font-condensed text-lg font-extrabold uppercase italic leading-[1.02] rtl:not-italic rtl:leading-snug min-[400px]:text-xl sm:text-3xl sm:leading-[0.95]">
              {t('experience_wait')}
            </p>
            <a
              href={`#${locatorId}`}
              className="relative inline-flex min-h-11 items-center gap-2 self-start font-condensed text-base font-bold uppercase tracking-[0.1em] underline decoration-white/50 decoration-2 underline-offset-[6px] can-hover:hover:decoration-white"
            >
              {t('stores_title')}
              <ArrowDownIcon className="rotate-180" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
