import Image from 'next/image';
import { CATEGORIES, type Category, type Competition } from '@/lib/palmares';

type Lang = 'ar' | 'fr' | 'en';

/** The Botola photo keeps only the platter and its crest (the purple banner is cropped off the file) */
const PLATTER = 'radial-gradient(ellipse 48.5% 35.5% at 50% 65%, #000 93%, transparent 100%), radial-gradient(ellipse 15% 16% at 50% 18%, #000 55%, transparent 100%)';
const FADE = 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)';

interface Props {
  id: string;
  competitions: Competition[];
  lang: Lang;
  copy: { kicker: string; title: string; categories: Record<Category, string> };
}

/**
 * Chapter IV: every competition engraved on the wall, grouped by where it was played. A photo of
 * the trophy appears beside its line on hover (always shown on touch screens).
 */
export function TrophyRoom({ id, competitions, lang, copy }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-[#0e0c0b] py-24 text-[#f3ece2] lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#d9a566]">{copy.kicker}</p>
        <h3 id={`${id}-title`} className="mt-4 font-condensed text-[clamp(48px,7vw,104px)] font-extrabold uppercase italic leading-[0.9] rtl:not-italic">
          {copy.title}
        </h3>

        {CATEGORIES.map((category) => {
          const list = competitions.filter((c) => c.category === category);
          return (
            <div key={category} className="mt-16 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
              <h4 className="font-condensed text-sm font-bold uppercase tracking-[0.2em] text-[#d9a566] lg:pt-9">{copy.categories[category]}</h4>
              <ul>
                {list.map((c) => {
                  const national = c.scope === 'national';
                  return (
                    <li key={c.id} className="group relative grid grid-cols-[clamp(4.5rem,9vw,8rem)_minmax(0,1fr)] items-center gap-x-6 border-t border-[#2a211c] py-7 last:border-b sm:gap-x-10">
                      {/* A red line draws itself across the row on hover */}
                      <span aria-hidden className="absolute -top-px start-0 h-px w-0 bg-[#c63a37] transition-[width] duration-500 group-hover:w-full motion-reduce:transition-none" />
                      <span
                        className={`font-condensed text-[clamp(64px,8vw,104px)] font-extrabold italic leading-[0.85] tabular-nums rtl:not-italic ${national ? 'text-[#ef5b52]' : 'text-[#f0c488]'}`}
                      >
                        {c.count}
                      </span>
                      <div className={`min-w-0 ${c.image ? 'pe-24 sm:pe-40 lg:pe-56' : ''}`}>
                        <p className="font-plaque text-[clamp(26px,3vw,38px)] font-semibold italic leading-tight rtl:not-italic">{c.name[lang]}</p>
                        <p className="mt-2 font-plaque text-lg leading-relaxed text-[#d9b27c]">
                          {c.seasons.map((s, k) => (
                            <span key={s}>
                              {k > 0 && ' · '}
                              <bdi dir="ltr">{s}</bdi>
                            </span>
                          ))}
                        </p>
                      </div>
                      {c.image && (
                        <Image
                          src={c.image.src}
                          alt={c.image.alt[lang]}
                          width={c.image.width}
                          height={c.image.height}
                          sizes="(min-width: 1024px) 180px, 110px"
                          loading="lazy"
                          style={c.id === 'botola' ? { maskImage: PLATTER, WebkitMaskImage: PLATTER } : { maskImage: FADE, WebkitMaskImage: FADE }}
                          className={`pointer-events-none absolute end-0 top-1/2 h-[120px] w-auto -translate-y-1/2 transition duration-500 sm:h-[160px] lg:h-[200px] lg:translate-x-4 lg:opacity-0 lg:group-hover:translate-x-0 lg:group-hover:opacity-100 motion-reduce:transition-none rtl:lg:-translate-x-4 ${
                            c.id === 'botola' ? '' : 'mix-blend-screen'
                          }`}
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
