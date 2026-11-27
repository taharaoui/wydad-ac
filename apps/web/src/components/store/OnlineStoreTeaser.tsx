import { useTranslations } from 'next-intl';
import { STORE } from '@/lib/store';

/** Shirt outline, 300 × 290: crew neck, set-in sleeves */
const SHIRT = 'M110 0C126 24 174 24 190 0L250 18L300 94L262 120L240 92V290H60V92L38 120L0 94L50 18Z';
const COLLAR = 'M110 0C126 24 174 24 190 0';
const RED = '#D9292F';
const CONDENSED = "'Barlow Condensed', 'Arial Narrow', sans-serif";

/**
 * Drawn suggestion of the merchandise to come (a shirt, a second one behind, a scarf, the store's
 * stamp). Line art on purpose: it shows no real product.
 */
function MerchSketch() {
  const ring = `${STORE.name} • Casablanca • `.toUpperCase();
  return (
    <svg viewBox="0 0 560 500" direction="ltr" className="h-auto w-full max-w-[560px] justify-self-center overflow-visible" aria-hidden>
      {/* Second shirt, in outline only */}
      <g transform="translate(222 40) rotate(8 150 145)" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="2" strokeLinejoin="round">
        <path d={SHIRT} />
        <path d={COLLAR} transform="translate(0 7)" />
        <path d="M72 276H228" strokeDasharray="5 6" />
      </g>

      {/* Main shirt */}
      <g transform="translate(112 96) rotate(-5 150 145)" style={{ filter: 'drop-shadow(0 26px 32px rgb(0 0 0 / 0.4))' }}>
        <path d={SHIRT} fill={RED} />
        {/* Sleeve seams */}
        <path d="M50 18 60 92M250 18 240 92" fill="none" stroke="#9E1B20" strokeWidth="2" strokeLinecap="round" />
        <path d={COLLAR} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        <path d="M0 94 38 120M300 94 262 120" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
        <path d="M70 278H230" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 6" />
      </g>

      {/* Scarf across the front */}
      <g transform="translate(20 352) rotate(-11 260 38)" style={{ filter: 'drop-shadow(0 18px 22px rgb(0 0 0 / 0.35))' }}>
        <path
          d={[...Array(11)].map((_, i) => `M-14 ${4 + i * 7}H0M520 ${4 + i * 7}H534`).join('')}
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect width="520" height="76" fill="#fff" />
        <rect width="64" height="76" fill={RED} />
        <rect x="456" width="64" height="76" fill={RED} />
        <path d="M18 0V76M40 0V76M480 0V76M502 0V76" stroke="#fff" strokeWidth="6" />
        <path d="M70 8H450M70 68H450" stroke={RED} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="6 5" />
        <text x="260" y="54" textAnchor="middle" fill={RED} fontFamily={CONDENSED} fontSize="46" fontStyle="italic" fontWeight="800" letterSpacing="10">
          WYDAD
        </text>
        <text x="122" y="47" textAnchor="middle" fill={RED} fontFamily={CONDENSED} fontSize="24" fontWeight="700" letterSpacing="4">
          1937
        </text>
        <text x="398" y="47" textAnchor="middle" fill={RED} fontFamily={CONDENSED} fontSize="24" fontWeight="700" letterSpacing="4">
          1937
        </text>
      </g>

      {/* The store's stamp: the crest in a turning ring of its name */}
      <g transform="translate(84 84)">
        <circle r="74" fill="#4A0E16" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />
        <g className="origin-center motion-safe:animate-[spin_36s_linear_infinite] [transform-box:fill-box]">
          <path id="store-stamp-ring" d="M0 0m-56 0a56 56 0 1 1 112 0a56 56 0 1 1 -112 0" fill="none" />
          <text fill="#fff" fontFamily={CONDENSED} fontSize="13" fontWeight="700" letterSpacing="3">
            <textPath href="#store-stamp-ring" textLength={2 * Math.PI * 56 - 4} lengthAdjust="spacing">
              {ring}
            </textPath>
          </text>
        </g>
        <image href="/images/wydad-crest-white.svg" x="-22" y="-28" width="44" height="56" />
      </g>
    </svg>
  );
}

/**
 * The online store to come. Self-contained on purpose: when the club opens its Shopify store, a
 * collection preview replaces this section and nothing else on the page changes. Links nowhere
 * outside the page: there is no online store yet.
 */
export function OnlineStoreTeaser({ followId }: { followId: string }) {
  const t = useTranslations('store');

  return (
    <section aria-labelledby="online-store-title" className="relative isolate overflow-hidden bg-wydad-burgundy text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:px-8 lg:py-28">
        <div>
          <p className="inline-flex items-center gap-2.5 border border-white/40 px-3.5 py-2 font-condensed text-sm font-bold uppercase tracking-[0.2em]">
            <span className="h-1.5 w-1.5 rounded-full bg-wydad-logo motion-safe:animate-pulse-live" aria-hidden />
            {t('teaser_label')}
          </p>
          <h2
            id="online-store-title"
            className="mt-7 text-balance font-condensed text-6xl font-extrabold uppercase italic leading-[0.88] rtl:not-italic rtl:leading-tight sm:text-8xl lg:text-[7rem]"
          >
            {t('teaser_title')}
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/75 sm:text-xl">{t('teaser_text')}</p>
          <a
            href={`#${followId}`}
            className="mt-9 inline-flex min-h-12 items-center rounded-sm border-2 border-white px-6 font-condensed text-lg font-bold uppercase tracking-[0.06em] transition-colors can-hover:hover:bg-white can-hover:hover:text-wydad-burgundy"
          >
            {t('teaser_cta')}
          </a>
        </div>
        <MerchSketch />
      </div>
    </section>
  );
}
