import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { GoldVitrine } from '@/components/gold/GoldVitrine';

/** Gold ink from the membership artwork */
const GOLD = 'text-[#E8C468]';

/**
 * Home page showcase of the Gold Membership, centred: label and title, the card presented in its
 * black case (GoldVitrine, the dominant element: as wide as the container), the three benefits between thin gold lines, the CTA to /gold-membership
 * and the first member. A near-black panel with rounded corners set on the white page (instead of a
 * full-bleed band), a thin gold rule along its top edge whose glow spills slightly onto the page
 * above, and only a faint deep red and warm glow behind the case.
 */
export async function GoldShowcase({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'home' });
  const tGold = await getTranslations({ locale, namespace: 'gold' });

  return (
    // The glow sits outside the panel's clipping so it can spill onto the white page above
    <div className="relative mx-3 sm:mx-4 md:mx-8">
      <div
        className="pointer-events-none absolute inset-x-[12%] -top-2.5 h-5 rounded-full bg-gradient-to-r from-transparent via-[#E8C468]/40 to-transparent blur-md md:inset-x-[18%]"
        aria-hidden
      />
      <section aria-labelledby="gold-showcase" className="relative isolate overflow-hidden rounded-[1.25rem] bg-[#070607] text-white sm:rounded-[1.5rem] md:rounded-[2rem]">
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_52%_34%_at_50%_50%,rgb(96_13_19/0.42),transparent_72%),radial-gradient(ellipse_30%_22%_at_50%_46%,rgb(232_196_104/0.07),transparent_70%)]"
          aria-hidden
        />
        {/* Thin gold rule along the top edge */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E8C468]/80 to-transparent" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E8C468]/35 to-transparent" aria-hidden />

        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
          <p className={`font-condensed text-sm font-bold uppercase tracking-[0.24em] ${GOLD}`}>Gold Membership</p>
          <h2 id="gold-showcase" className="mx-auto mt-4 max-w-3xl font-condensed text-[2.6rem] font-extrabold uppercase leading-[0.92] sm:text-6xl lg:text-7xl">
            {t('gold_title_1')}{' '}
            {/* The gradient only paints inside the box: padding below keeps Arabic dots (ي) from being cut */}
            <span className="-mb-[0.2em] block bg-gradient-to-b from-[#F6E3A1] via-[#E8C468] to-[#B8892F] bg-clip-text pb-[0.2em] text-transparent">{t('gold_title_2')}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">{t('gold_text')}</p>

          <div className="mt-10 sm:mt-14">
            <GoldVitrine alt={tGold('card_alt')} />
          </div>

          {/* Three columns between thin gold lines; stacked between horizontal ones on phones */}
          <ul className="mx-auto mt-10 grid max-w-4xl sm:mt-14 sm:grid-cols-3">
            {(['box', 'hospitality', 'team_experiences'] as const).map((b, i) => (
              <li
                key={b}
                className={`relative flex flex-col items-center gap-3 px-6 py-5 sm:py-2 ${
                  i > 0
                    ? 'before:absolute before:inset-x-10 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-[#E8C468]/55 before:to-transparent sm:before:inset-x-auto sm:before:inset-y-0 sm:before:start-0 sm:before:h-auto sm:before:w-px sm:before:bg-gradient-to-b'
                    : ''
                }`}
              >
                <span className="h-2 w-2 rotate-45 bg-[#E8C468]" aria-hidden />
                <span className="font-condensed text-lg font-semibold uppercase leading-tight tracking-wide text-white/90">{tGold(`benefit_${b}`)}</span>
              </li>
            ))}
          </ul>

          <Link
            href="/gold-membership"
            className="group mt-10 flex min-h-12 w-full items-center justify-center gap-2 bg-gradient-to-b from-[#F3D98A] to-[#C9A24A] px-7 font-condensed text-lg font-extrabold uppercase tracking-wide text-[#1a1407] shadow-[0_10px_30px_rgb(232_196_104/0.25)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E8C468]/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:mt-12 sm:inline-flex sm:w-auto"
          >
            {t('gold_cta')}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
          <p className="mt-6 font-condensed uppercase tracking-[0.14em] text-white/55">
            {tGold('first_owner_kicker')} · <span className="text-white">{tGold('first_owner_name')}</span>
          </p>
        </div>
      </section>
    </div>
  );
}
