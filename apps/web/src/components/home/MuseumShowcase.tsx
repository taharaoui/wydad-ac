import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { BOTOLA, HONOURS, type Honour, type Lang } from '@/lib/palmares';

const CHAMPIONS_LEAGUE = HONOURS.find((h) => h.id === 'caf-champions-league')!;

/**
 * The museum on the home page, as the entrance of a real hall: the Botola plate and the Champions
 * League trophy side by side on one ledge under a single warm light, each with its museum label,
 * and the way in (/club/honours) set like carved signage. No figures, no effects. The whole panel
 * is clickable through its one link.
 */
export async function MuseumShowcase({ locale, title }: { locale: string; title?: string }) {
  const t = await getTranslations('museum');
  const lang = locale as Lang;

  return (
    <div className="relative mx-3 sm:mx-4 md:mx-8">
      <section aria-labelledby="home-museum" className="group relative isolate overflow-hidden rounded-[1.25rem] bg-museum-hall text-museum-ivory sm:rounded-[1.5rem] md:rounded-[2rem]">
        {/* One warm light from the ceiling; the floor falls into shadow */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgb(242_226_196/0.09),transparent_75%)]" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-black/50 to-transparent" aria-hidden />

        <div className="mx-auto max-w-6xl px-6 pb-14 pt-14 text-center sm:px-10 sm:pb-20 sm:pt-20">
          <p className="font-body text-[11px] font-medium uppercase tracking-[0.42em] text-museum-champagne sm:text-xs rtl:tracking-normal">{t('home_label')}</p>
          <h2 id="home-museum" className="mx-auto mt-5 max-w-3xl font-serif text-[2.4rem] font-medium leading-[1.05] sm:text-6xl lg:text-[4.25rem]">
            {title ?? t('home_title')}
          </h2>

          {/* The two trophies on one ledge */}
          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 items-end gap-4 sm:mt-16 sm:gap-10">
            {[BOTOLA, CHAMPIONS_LEAGUE].map((h) => (
              <Exhibit key={h.id} honour={h} lang={lang} />
            ))}
          </div>
          <div className="relative mx-auto -mt-6 h-px max-w-4xl bg-museum-champagne/25 sm:-mt-10" aria-hidden />
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-4 pt-5 sm:gap-10">
            {[BOTOLA, CHAMPIONS_LEAGUE].map((h) => (
              <p key={h.id} className="font-serif text-base italic leading-snug text-museum-ivory/75 sm:text-xl rtl:not-italic">
                {h.name[lang]}
              </p>
            ))}
          </div>

          {/* The entrance, set like carved signage; its ::after makes the whole panel the link */}
          <Link
            href="/club/honours"
            className="mx-auto mt-14 flex max-w-md items-center justify-center gap-3 py-3 font-serif text-[15px] uppercase tracking-[0.26em] sm:gap-5 sm:tracking-[0.34em] text-museum-ivory transition-colors duration-700 after:absolute after:inset-0 after:content-[''] group-hover:text-museum-champagne focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-museum-champagne sm:mt-16 sm:text-xl rtl:tracking-normal"
          >
            <span aria-hidden className="h-px w-8 shrink-0 bg-museum-champagne/50 transition-[width,background-color] duration-700 group-hover:w-12 group-hover:bg-museum-champagne motion-reduce:transition-none sm:w-16 sm:group-hover:w-24" />
            <span className="shrink-0">{t('home_cta')}</span>
            <span aria-hidden className="h-px w-8 shrink-0 bg-museum-champagne/50 transition-[width,background-color] duration-700 group-hover:w-12 group-hover:bg-museum-champagne motion-reduce:transition-none sm:w-16 sm:group-hover:w-24" />
          </Link>
        </div>
      </section>
    </div>
  );
}

/** A trophy on the ledge: the photograph only, its black backdrop melted into the hall */
function Exhibit({ honour, lang }: { honour: Honour; lang: Lang }) {
  const photo = honour.photo;
  if (!photo) return <div />;
  return (
    <Image
      src={photo.src}
      alt={photo.alt[lang]}
      width={photo.width}
      height={photo.height}
      sizes="(min-width: 1024px) 420px, 45vw"
      className="mx-auto h-auto w-full max-w-[380px] mix-blend-lighten [mask-image:radial-gradient(ellipse_closest-side,black_74%,transparent)] transition-transform duration-1000 ease-out group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
    />
  );
}
