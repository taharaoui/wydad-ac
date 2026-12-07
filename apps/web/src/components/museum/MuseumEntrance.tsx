import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { BOTOLA, HERO_MEDIA, span } from '@/lib/palmares';

/**
 * A. The entrance: the dark hall, and the league titles as its monument. Behind them, either the
 * render set in HERO_MEDIA (lib/palmares.ts) or, until there is one, the seasons themselves engraved
 * in a ring that turns very slowly.
 */
export function MuseumEntrance() {
  const t = useTranslations('museum');
  const { first, last } = span(BOTOLA);

  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-museum-hall text-museum-ivory lg:min-h-[calc(100svh-4.5rem)]">
      {HERO_MEDIA?.video ? (
        <video
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60 motion-reduce:hidden"
          autoPlay
          muted
          loop
          playsInline
          poster={HERO_MEDIA.poster}
          aria-hidden
        >
          {HERO_MEDIA.video.webm && <source src={HERO_MEDIA.video.webm} type="video/webm" />}
          {HERO_MEDIA.video.mp4 && <source src={HERO_MEDIA.video.mp4} type="video/mp4" />}
        </video>
      ) : HERO_MEDIA?.image ? (
        <Image src={HERO_MEDIA.image.src} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-60" />
      ) : (
        <EngravedSeasons seasons={BOTOLA.seasons} />
      )}
      {/* One lamp from above, and the floor falling into shadow */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_55%_at_50%_0%,rgb(242_237_227/0.07),transparent_70%)]" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-museum-hall to-transparent" aria-hidden />

      <div className="mx-auto w-full max-w-7xl px-5 py-20 text-center sm:px-8">
        <p className="museum-rise font-body text-[11px] font-medium uppercase tracking-[0.42em] text-museum-champagne sm:text-xs">{t('label')}</p>
        <h1
          className="museum-rise [animation-delay:150ms] mx-auto mt-6 max-w-3xl font-serif text-4xl font-medium uppercase leading-[1.05] tracking-[0.06em] sm:text-6xl rtl:tracking-normal"
        >
          {t('headline')}
        </h1>

        <p className="museum-rise [animation-delay:350ms] mt-6 sm:mt-4">
          <span className="museum-numeral block font-serif text-[clamp(9rem,34vw,21rem)] font-medium leading-[0.85] tabular-nums lining-nums" dir="ltr">
            {BOTOLA.count}
          </span>
          <span className="mt-4 block font-body text-xs font-medium uppercase tracking-[0.32em] text-museum-ivory/80 sm:text-sm rtl:tracking-normal">
            {t('botola_titles')}
          </span>
        </p>

        <p className="museum-rise [animation-delay:550ms] mx-auto mt-8 max-w-md font-serif text-xl italic lining-nums leading-snug text-museum-ivory/75 sm:text-2xl rtl:not-italic">
          {t('intro', { first, last })}
        </p>

        <a
          href="#salle-nationale"
          className="museum-rise [animation-delay:750ms] group mt-12 inline-flex flex-col items-center gap-3 font-body text-[11px] font-medium uppercase tracking-[0.36em] text-museum-ivory transition-colors hover:text-museum-champagne focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-museum-champagne sm:text-xs rtl:tracking-normal"
        >
          {t('explore')}
          <span className="block h-12 w-px origin-top bg-museum-champagne/70 transition-transform duration-500 group-hover:scale-y-125" aria-hidden />
        </a>
      </div>
    </section>
  );
}

/** The seasons won, set around a circle like the rim of a medal */
function EngravedSeasons({ seasons }: { seasons: string[] }) {
  const text = seasons.join('  ·  ') + '  ·  ';
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center" aria-hidden>
      <svg viewBox="0 0 1000 1000" className="museum-ring h-[150vmin] w-[150vmin] max-w-none opacity-[0.16] sm:h-[118vmin] sm:w-[118vmin]">
        <defs>
          <path id="museum-rim" d="M500,500 m-440,0 a440,440 0 1,1 880,0 a440,440 0 1,1 -880,0" />
        </defs>
        <circle cx="500" cy="500" r="472" fill="none" stroke="#c8b183" strokeWidth="0.6" />
        <circle cx="500" cy="500" r="408" fill="none" stroke="#c8b183" strokeWidth="0.6" />
        <text fill="#c8b183" fontSize="23" letterSpacing="3" className="font-serif">
          <textPath href="#museum-rim" textLength="2740" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
    </div>
  );
}
