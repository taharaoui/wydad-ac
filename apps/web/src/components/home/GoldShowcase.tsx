import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { GoldVitrine } from '@/components/gold/GoldVitrine';

/** Gold accents: a deep gold that reads on white (kicker, rules, diamonds) and the card's own gold */
const GOLD_INK = 'text-[#9A7526]';
const GOLD_LINE = 'bg-[#D9B45A]';

/**
 * Home page showcase of the Gold Membership, on the page itself like the sections around it: the
 * text on the white page (black title with its second line in gold, the three benefits between thin
 * gold rules, the club's red button), and the spinning card on its dark stage beside it, set like
 * the Palmarès photo above it but on the other side. Gold is an accent, not a backdrop.
 */
export async function GoldShowcase({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'home' });
  const tGold = await getTranslations({ locale, namespace: 'gold' });

  return (
    <section aria-labelledby="gold-showcase" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
        <div className="lg:order-2">
          <GoldVitrine alt={tGold('card_alt')} />
        </div>

        <div className="lg:order-1">
          <p className={`flex items-center gap-3 font-condensed text-sm font-bold uppercase tracking-[0.24em] ${GOLD_INK} rtl:tracking-normal`}>
            <span className={`h-px w-10 ${GOLD_LINE}`} aria-hidden />
            Gold Membership
          </p>
          <h2 id="gold-showcase" className="mt-4 font-condensed text-[2.6rem] font-extrabold uppercase italic leading-[0.92] text-fg rtl:not-italic sm:text-6xl">
            {t('gold_title_1')}{' '}
            {/* The gradient only paints inside the box: padding below keeps Arabic dots (ي) from being cut */}
            <span className="-mb-[0.2em] block bg-gradient-to-b from-[#C9A24A] via-[#A8822F] to-[#7E5E1A] bg-clip-text pb-[0.2em] pe-[0.1em] text-transparent">
              {t('gold_title_2')}
            </span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-fg-secondary sm:text-lg">{t('gold_text')}</p>

          {/* The three benefits, each on a thin gold rule */}
          <ul className="mt-8 max-w-xl">
            {(['box', 'hospitality', 'team_experiences'] as const).map((b) => (
              <li key={b} className="flex items-center gap-4 border-t border-[#D9B45A]/45 py-4 last:border-b">
                <span className={`h-2 w-2 shrink-0 rotate-45 ${GOLD_LINE}`} aria-hidden />
                <span className="font-condensed text-lg font-semibold uppercase leading-tight tracking-wide text-fg">{tGold(`benefit_${b}`)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col items-start gap-5">
            <Link
              href="/gold-membership"
              className="group inline-flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap bg-wydad-logo px-7 sm:w-auto font-condensed text-lg font-extrabold uppercase italic text-white transition-colors hover:bg-wydad-red-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D9B45A]/60 rtl:not-italic"
            >
              {t('gold_cta')}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden>
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </Link>
            <p className="font-condensed uppercase tracking-[0.14em] text-fg-secondary rtl:tracking-normal">
              {tGold('first_owner_kicker')} · <span className="text-fg">{tGold('first_owner_name')}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
