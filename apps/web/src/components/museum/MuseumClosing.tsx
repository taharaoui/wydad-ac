import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { BOTOLA, CLOSING_PHOTO, type Lang } from '@/lib/palmares';

/** F. The way out: the last title won, celebrated, under the line the visit ends on */
export function MuseumClosing({ lang }: { lang: Lang }) {
  const t = useTranslations('museum');
  // Which league title this photo celebrates, counted from the seasons list
  const n = BOTOLA.seasons.indexOf(CLOSING_PHOTO.season) + 1;

  return (
    <section aria-labelledby="museum-closing" className="relative isolate flex min-h-[80svh] items-end overflow-hidden bg-museum-hall text-museum-ivory">
      <Image src={CLOSING_PHOTO.src} alt={CLOSING_PHOTO.alt[lang]} fill sizes="100vw" loading="lazy" className="-z-10 object-cover object-center opacity-55" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-museum-hall via-museum-hall/60 to-museum-hall/30" aria-hidden />

      <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-40 sm:px-8 sm:pb-28">
        <h2 id="museum-closing" className="font-serif text-5xl font-medium uppercase leading-[0.95] tracking-[0.03em] sm:text-8xl rtl:tracking-normal">
          <span className="block">{t('closing_1')}</span>
          <span className="block text-museum-champagne">{t('closing_2')}</span>
        </h2>
        {n > 0 && (
          <p className="mt-8 font-body text-xs uppercase tracking-[0.28em] text-museum-ivory/60 rtl:tracking-normal">
            {/* The season isolated (LRI … PDI) so "2021-22" doesn't flip inside Arabic */}
            {t('closing_caption', { season: `\u2066${CLOSING_PHOTO.season}\u2069`, n })}
          </p>
        )}
      </div>
    </section>
  );
}
