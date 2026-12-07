import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { BOTOLA, NATIONAL, type Honour, type Lang } from '@/lib/palmares';
import { TrophyLight } from './TrophyLight';

/**
 * B. The national trophy room. The league's shield takes the wall on its own, with its seasons
 * engraved beside it; the other national trophies hang lower on the opposite side. A trophy with no
 * photo shows the club's pennant; one with neither is told in type alone.
 */
export function NationalRoom({ lang }: { lang: Lang }) {
  const t = useTranslations('museum');
  const others = NATIONAL.filter((h) => h.id !== BOTOLA.id);

  return (
    <section id="salle-nationale" aria-labelledby="salle-nationale-title" className="scroll-mt-20 bg-museum-hall text-museum-ivory">
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-16 sm:px-8 sm:pb-36 sm:pt-32">
        <header className="max-w-xl">
          <p className="font-body text-[11px] font-medium uppercase tracking-[0.36em] text-museum-champagne sm:text-xs rtl:tracking-normal">{t('room_label')}</p>
          <h2 id="salle-nationale-title" className="mt-4 font-serif text-4xl font-medium leading-tight sm:text-6xl">
            {t('room_title')}
          </h2>
        </header>

        <div className="mt-16 grid gap-20 sm:mt-24 lg:grid-cols-12 lg:gap-x-10">
          {/* The league, alone on its wall */}
          <article className="lg:col-span-7">
            <div className="grid items-end gap-10 sm:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
              {BOTOLA.photo && (
                <figure className="group relative mx-auto w-full max-w-[340px] sm:max-w-none">
                  {/* A hairline frame set off the photo, like a museum mount */}
                  <span className="pointer-events-none absolute -inset-3 border border-museum-champagne/25 transition-colors duration-700 group-hover:border-museum-champagne/60" aria-hidden />
                  {BOTOLA.photo.mask ? (
                    <TrophyLight
                      src={BOTOLA.photo.src}
                      width={BOTOLA.photo.width}
                      height={BOTOLA.photo.height}
                      mask={BOTOLA.photo.mask}
                      alt={BOTOLA.photo.alt[lang]}
                      sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 340px"
                      className="relative w-full bg-black shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)]"
                    />
                  ) : (
                  <Image
                    src={BOTOLA.photo.src}
                    alt={BOTOLA.photo.alt[lang]}
                    width={BOTOLA.photo.width}
                    height={BOTOLA.photo.height}
                    sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 340px"
                    className="relative h-auto w-full shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  )}
                </figure>
              )}
              <div>
                <p className="font-serif text-[7rem] font-medium leading-[0.8] text-museum-champagne sm:text-[9rem] lining-nums">
                  {BOTOLA.count}
                </p>
                <h3 className="mt-5 font-serif text-3xl font-medium leading-tight">{BOTOLA.name[lang]}</h3>
                <Seasons honour={BOTOLA} label={t('seasons')} columns />
              </div>
            </div>
          </article>

          {/* The cups, hung lower on the other wall */}
          <div className="flex flex-col gap-20 lg:col-span-4 lg:col-start-9 lg:pt-40">
            {others.map((h) => (
              <OtherTrophy key={h.id} honour={h} lang={lang} titles={t('titles', { count: h.count })} seasonsLabel={t('seasons')} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function OtherTrophy({ honour, lang, titles, seasonsLabel }: { honour: Honour; lang: Lang; titles: string; seasonsLabel: string }) {
  const image = honour.photo ?? honour.pennant;
  return (
    <article className={`group grid items-end gap-6 border-t border-museum-champagne/20 pt-8 ${image ? 'grid-cols-[auto_minmax(0,1fr)]' : ''}`}>
      {/* No image of this trophy yet: it is told in type alone */}
      {image &&
        (image.mask ? (
          <TrophyLight
            src={image.src}
            width={image.width}
            height={image.height}
            mask={image.mask}
            alt={image.alt[lang]}
            sizes="120px"
            delay={2.4}
            className="w-24 bg-black shadow-[0_24px_30px_-10px_rgb(0_0_0/0.6)] sm:w-28"
          />
        ) : (
        <Image
          src={image.src}
          alt={image.alt[lang]}
          width={image.width}
          height={image.height}
          sizes="120px"
          className="h-auto w-24 drop-shadow-[0_24px_30px_rgb(0_0_0/0.6)] transition-transform duration-700 ease-out group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 sm:w-28"
        />
        ))}
      <div>
        <p className="font-serif text-6xl font-medium leading-none text-museum-champagne lining-nums">
          {honour.count}
        </p>
        <h3 className="mt-3 font-serif text-2xl font-medium leading-tight">{honour.name[lang]}</h3>
        <p className="sr-only">{titles}</p>
        <Seasons honour={honour} label={seasonsLabel} />
      </div>
    </article>
  );
}

function Seasons({ honour, label, columns = false }: { honour: Honour; label: string; columns?: boolean }) {
  return (
    <div className="mt-6">
      <p className="font-body text-[10px] font-medium uppercase tracking-[0.3em] text-museum-ivory/50 rtl:tracking-normal">{label}</p>
      <ul className={`mt-3 font-body text-sm tabular-nums text-museum-ivory/75 ${columns ? 'grid grid-cols-3 gap-x-4 gap-y-1.5 sm:grid-cols-2 xl:grid-cols-3' : 'flex flex-wrap gap-x-4 gap-y-1.5'}`}>
        {honour.seasons.map((s) => (
          <li key={s}>
            <bdi dir="ltr">{s}</bdi>
          </li>
        ))}
      </ul>
    </div>
  );
}
