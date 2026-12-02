import Image from 'next/image';
import type { AfricanNight, TrophyImage } from '@/lib/palmares';

type Lang = 'ar' | 'fr' | 'en';

/** The photo's edges fade out so its black frame melts into the room */
const FADE = 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)';

interface Props {
  id: string;
  nights: AfricanNight[];
  trophy: TrophyImage;
  lang: Lang;
  copy: { kicker: string; title: string; intro: string; trophy: string; stadiumAlt: string; stadiumCaption: string };
}

/**
 * Chapter II: each Champions League title as a story, in the club's own published words. On wide
 * screens the trophy stays in view while the three finals scroll past it; the last one, won at
 * home, opens onto the Stade Mohammed V.
 */
export function AfricanNights({ id, nights, trophy, lang, copy }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative bg-[#0a0807] text-[#f3ece2]">
      <div className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8 lg:pt-32">
        <p className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#d9a566]">{copy.kicker}</p>
        <h3 id={`${id}-title`} className="mt-4 max-w-[900px] font-condensed text-[clamp(48px,7vw,104px)] font-extrabold uppercase italic leading-[0.9] rtl:not-italic">
          {copy.title}
        </h3>
        <p className="mt-6 max-w-[640px] font-plaque text-2xl italic leading-snug text-[#cfc5b8] rtl:not-italic">{copy.intro}</p>

        <div className="mt-10 lg:mt-0 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          {/* The trophy, under its own light */}
          <div className="relative flex items-center justify-center py-6 lg:sticky lg:top-24 lg:h-[calc(100vh-7rem)] lg:py-0">
            <div aria-hidden className="absolute inset-x-0 top-1/2 mx-auto aspect-square w-[min(90%,520px)] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(240,196,136,0.18),rgba(240,196,136,0)_65%)]" />
            <figure className="relative flex flex-col items-center">
              <Image
                src={trophy.src}
                alt={trophy.alt[lang]}
                width={trophy.width}
                height={trophy.height}
                sizes="(min-width: 1024px) 420px, 260px"
                loading="lazy"
                style={{ maskImage: FADE, WebkitMaskImage: FADE }}
                className="h-[clamp(300px,58vh,560px)] w-auto mix-blend-screen"
              />
              <figcaption className="mt-2 flex items-baseline gap-3">
                <span className="font-condensed text-5xl font-extrabold italic leading-none text-[#f0c488] rtl:not-italic">{nights.length}</span>
                <span className="font-plaque text-xl italic text-[#d9b27c] rtl:not-italic">{copy.trophy}</span>
              </figcaption>
            </figure>
          </div>

          <ol>
            {nights.map((n) => (
              <li key={n.season} className="relative flex flex-col justify-center border-t border-[#2a211c] py-16 first:border-t-0 lg:min-h-[78vh] lg:first:border-t">
                <span
                  aria-hidden
                  className="block select-none font-condensed text-[clamp(120px,16vw,230px)] font-extrabold italic leading-[0.8] tracking-[-0.03em] text-transparent [-webkit-text-stroke:1.5px_rgba(240,196,136,0.55)] rtl:not-italic"
                >
                  {n.year}
                </span>
                <h4 className="mt-6 font-condensed text-4xl font-extrabold uppercase italic leading-none text-[#f3ece2] rtl:not-italic sm:text-5xl">
                  <span className="sr-only">{n.year} · </span>
                  {n.title[lang]}
                </h4>
                <p className="mt-6 max-w-[620px] font-plaque text-[22px] leading-relaxed text-[#e6ddd1] sm:text-2xl">{n.story[lang]}</p>
                {n.year === nights[nights.length - 1].year && (
                  <figure className="relative mt-10 overflow-hidden lg:-me-[max(0px,calc((100vw-80rem)/2))]">
                    <div className="relative aspect-[16/10] sm:aspect-[16/8]">
                      <Image
                        src="/images/club/stade-mohammed-v.webp"
                        alt={copy.stadiumAlt}
                        fill
                        sizes="(min-width: 1024px) 60vw, 100vw"
                        loading="lazy"
                        className="object-cover object-[50%_55%] opacity-80"
                      />
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0a0807] via-transparent to-[#0a0807]/40" />
                    </div>
                    <figcaption className="mt-3 font-plaque text-lg italic text-[#b5aa9c] rtl:not-italic">{copy.stadiumCaption}</figcaption>
                  </figure>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
