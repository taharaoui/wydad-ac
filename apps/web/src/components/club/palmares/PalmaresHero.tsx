import Image from 'next/image';
import type { ReactNode } from 'react';

interface Props {
  total: number;
  copy: { kicker: string; title: string; accent: string; legacy: ReactNode; photoAlt: string; photoCaption: string; chapters: string; nav: { href: string; label: string }[] };
}

/**
 * Entrance of the honours: the players celebrating the 2022 league title with the trophy, graded
 * dark on the text side, with the trophy count as a typographic object and the club's records told
 * in one sentence.
 */
export function PalmaresHero({ total, copy }: Props) {
  return (
    <header className="relative isolate overflow-hidden bg-[#070504] text-[#f3ece2]">
      {/* On wide screens the photo sits to the side, so the trophy stays clear of the text */}
      <div className="absolute inset-0 -z-10 lg:start-[30%]">
        <Image
          src="/images/honours/botola-2022-celebration.webp"
          alt={copy.photoAlt}
          fill
          priority
          sizes="(min-width: 1024px) 70vw, 100vw"
          className="object-cover object-[55%_40%] opacity-90"
        />
        <div className="absolute inset-0 bg-[#3d070b]/25 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070504] via-[#070504]/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070504] via-[#070504]/40 to-transparent rtl:bg-gradient-to-l" />
      </div>

      {/* The count, as large as the stand */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-[0.12em] end-[-0.04em] select-none font-condensed text-[clamp(220px,42vw,640px)] font-extrabold italic leading-none tracking-[-0.04em] text-transparent [-webkit-text-stroke:2px_rgba(240,196,136,0.22)] rtl:not-italic"
      >
        {total}
      </span>

      <p className="absolute end-4 top-24 z-10 hidden max-w-[260px] text-end font-plaque text-lg italic text-[#e6ddd1] sm:end-6 lg:end-8 lg:block rtl:not-italic">{copy.photoCaption}</p>

      <div className="relative mx-auto flex min-h-[640px] max-w-7xl flex-col justify-end px-4 pb-14 pt-28 sm:px-6 lg:min-h-[780px] lg:px-8 lg:pb-20">
        <p className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#d9a566]">{copy.kicker}</p>
        <h2 id="honours-title" className="mt-4 max-w-[900px] font-condensed text-[clamp(56px,9vw,128px)] font-extrabold uppercase italic leading-[0.88] rtl:not-italic">
          {copy.title}
          <span className="mt-3 block font-plaque text-[clamp(26px,3.4vw,44px)] font-medium normal-case italic leading-tight text-[#f0c488] rtl:not-italic">
            {copy.accent}
          </span>
        </h2>
        <p className="mt-8 max-w-[760px] text-lg leading-relaxed text-[#e6ddd1] sm:text-xl [&_b]:font-condensed [&_b]:text-[1.6em] [&_b]:font-extrabold [&_b]:italic [&_b]:leading-none [&_b]:text-[#ef5b52] rtl:[&_b]:not-italic">
          {copy.legacy}
        </p>

        <nav aria-label={copy.chapters} className="mt-12 border-t border-[#f3ece2]/15 pt-5">
          <ol className="flex flex-wrap gap-x-8 gap-y-1">
            {copy.nav.map((c, i) => (
              <li key={c.href}>
                <a href={c.href} className="group inline-flex min-h-11 items-center gap-2.5 text-sm text-[#cfc5b8] transition-colors hover:text-white">
                  <span className="font-plaque text-base italic text-[#d9a566]">{['I', 'II', 'III', 'IV'][i]}</span>
                  <span className="font-condensed text-base font-bold uppercase tracking-[0.08em]">{c.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </header>
  );
}
