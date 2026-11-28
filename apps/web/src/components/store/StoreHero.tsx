import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { STORE, sharedHours } from '@/lib/store';
import { ArrowDownIcon } from './icons';

/**
 * Each line rises in turn on arrival; nothing moves when the visitor asks for reduced motion. The delay
 * sits inside the animation shorthand, which would otherwise reset a separate animation-delay.
 */
const rise = [
  'motion-safe:animate-[slide-up_0.8s_cubic-bezier(0.2,0.7,0.2,1)_both]',
  'motion-safe:animate-[slide-up_0.8s_cubic-bezier(0.2,0.7,0.2,1)_90ms_both]',
  'motion-safe:animate-[slide-up_0.8s_cubic-bezier(0.2,0.7,0.2,1)_180ms_both]',
  'motion-safe:animate-[slide-up_0.8s_cubic-bezier(0.2,0.7,0.2,1)_270ms_both]',
  'motion-safe:animate-[slide-up_0.8s_cubic-bezier(0.2,0.7,0.2,1)_360ms_both]',
];

/** Opening of /boutique: the store's name, the promise, and the way down to the two shops */
export function StoreHero({ locatorId }: { locatorId: string }) {
  const t = useTranslations('store');
  const hours = sharedHours();

  return (
    <section className="relative isolate overflow-hidden bg-surface-dark text-white">
      {/* The crest, oversized and faint, bleeding off the end edge */}
      <Image
        src="/images/wydad-crest-white.svg"
        alt=""
        width={220}
        height={280}
        aria-hidden
        className="pointer-events-none absolute -end-28 top-1/2 -z-10 h-[125%] w-auto -translate-y-1/2 opacity-[0.07] sm:-end-16 lg:end-[4%] lg:h-[118%]"
      />

      <div className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
        <div className={`flex items-center gap-4 ${rise[0]}`}>
          {/* Round, as the store shows it on Instagram; its red differs from the band's, so a white ring frames it */}
          <Image
            src={STORE.logo.src}
            alt=""
            width={STORE.logo.width}
            height={STORE.logo.height}
            priority
            className="h-16 w-16 shrink-0 rounded-full shadow-lg ring-2 ring-white/80 sm:h-24 sm:w-24"
          />
          <p className="font-condensed text-sm font-bold uppercase tracking-[0.22em] text-white/80">{STORE.name}</p>
        </div>

        <h1
          className={`mt-8 max-w-5xl text-balance font-condensed text-[3.4rem] font-extrabold uppercase italic leading-[0.88] tracking-[-0.01em] sm:text-8xl lg:text-[8.75rem] rtl:not-italic rtl:leading-[1.2] ${rise[1]}`}
        >
          {t('hero_title')}
        </h1>

        <p className={`mt-6 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl ${rise[2]}`}>{t('hero_text')}</p>

        <a
          href={`#${locatorId}`}
          className={`group mt-9 inline-flex min-h-12 items-center gap-3 rounded-sm bg-white px-6 font-condensed text-lg font-bold uppercase tracking-[0.06em] text-wydad-logo transition-colors can-hover:hover:bg-wydad-charcoal can-hover:hover:text-white ${rise[3]}`}
        >
          {t('hero_cta')}
          <ArrowDownIcon className="transition-transform duration-300 motion-safe:group-hover:translate-y-0.5" />
        </a>

        <ul className={`mt-12 flex flex-col gap-3 border-t border-white/20 pt-6 font-condensed text-base font-semibold uppercase tracking-[0.12em] text-white/85 sm:mt-16 sm:flex-row sm:flex-wrap sm:gap-x-10 ${rise[4]}`}>
          <li>{t('hero_count', { count: STORE.locations.length })}</li>
          {hours && (
            <li>
              {t('every_day')} · <span dir="ltr" className="whitespace-nowrap">{hours.opens} – {hours.closes}</span>
            </li>
          )}
          <li className="text-white">{t('online_soon')}</li>
        </ul>
      </div>
    </section>
  );
}
