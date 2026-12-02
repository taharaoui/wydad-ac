import Image from 'next/image';
import type { Competition } from '@/lib/palmares';
import { TrophyOutline } from './TrophyPlaceholder';

type Lang = 'ar' | 'fr' | 'en';

/**
 * The Botola photo keeps only the platter and its crest: a soft mask hides the blurred stadium
 * behind it (the purple banner below is already cropped off the file)
 */
const PLATTER_MASK =
  'radial-gradient(ellipse 48.5% 35.5% at 50% 65%, #000 93%, transparent 100%), radial-gradient(ellipse 15% 16% at 50% 18%, #000 55%, transparent 100%)';

/** National showcase: one display case per trophy, the league one twice as wide */
export function NationalShowcase({ id, competitions, lang, copy }: { id: string; competitions: Competition[]; lang: Lang; copy: { kicker: string; title: string; photoSoon: string } }) {
  return (
    <div id={id} className="border-t border-[#2a211c] bg-gradient-to-b from-[#0e0c0b] to-[#120e0c] py-20 text-[#f3ece2] lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="font-condensed text-xs font-bold uppercase tracking-[0.18em] text-[#d9a566]">{copy.kicker}</p>
        <h3 className="mt-2.5 font-condensed text-5xl font-extrabold uppercase italic leading-none rtl:not-italic lg:text-[64px]">{copy.title}</h3>

        <ul className="mt-12 flex flex-wrap gap-6">
          {competitions.map((c, i) => (
            <li
              key={c.id}
              style={{ flexGrow: i === 0 ? 2 : 1 }}
              className="flex min-w-0 shrink basis-[300px] flex-col gap-5 border border-[#5a4636] bg-gradient-to-b from-[#1a1410] to-[#0f0b09] p-6 sm:p-8"
            >
              <div className="relative flex h-[220px] items-center justify-center border-b border-[#3a302a] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,226,170,0.22),rgba(255,226,170,0)_70%)]">
                {c.image ? (
                  <Image
                    src={c.image.src}
                    alt={c.image.alt[lang]}
                    width={c.image.width}
                    height={c.image.height}
                    sizes="170px"
                    loading="lazy"
                    style={{ maskImage: PLATTER_MASK, WebkitMaskImage: PLATTER_MASK }}
                    className="h-[210px] w-auto"
                  />
                ) : (
                  <>
                    <TrophyOutline className="h-[165px] w-[110px]" />
                    <span className="absolute bottom-2 end-0 border border-dashed border-[#6b5a48] px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-[#b5aa9c]">{copy.photoSoon}</span>
                  </>
                )}
              </div>
              <div className="flex items-baseline gap-3.5">
                <span className="font-condensed text-7xl font-extrabold italic leading-none text-[#ef5b52] rtl:not-italic">{c.count}</span>
                <span className="font-plaque text-[28px] font-semibold italic leading-tight rtl:not-italic">{c.name[lang]}</span>
              </div>
              <p className="font-plaque text-lg font-semibold leading-[1.7] text-[#d9b27c]">
                {c.seasons.map((s, k) => (
                  <span key={s}>
                    {k > 0 && ' · '}
                    <bdi dir="ltr">{s}</bdi>
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
