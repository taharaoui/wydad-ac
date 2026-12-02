import { getTranslations } from 'next-intl/server';
import { INTERNATIONAL, LEAGUE, NATIONAL } from '@/lib/palmares';
import { MuseumHall } from './MuseumHall';
import { NationalShowcase } from './NationalShowcase';
import { WorldSlider } from './WorldSlider';

type Lang = 'ar' | 'fr' | 'en';

/**
 * The club's honours as a museum visit: the league titles in a dark hall lit by a lamp, the
 * national trophies in display cases, the international ones on a slider, then on to the identity.
 * Everything comes from lib/palmares.ts.
 */
export async function PalmaresMuseum({ locale, lang }: { locale: string; lang: Lang }) {
  const t = await getTranslations({ locale, namespace: 'club' });
  const rtl = locale === 'ar';
  const seasons = LEAGUE.seasons;
  const range = { first: seasons[0], last: seasons[seasons.length - 1] };

  return (
    <section id="honours" aria-labelledby="honours-title">
      <MuseumHall
        count={LEAGUE.count}
        seasons={seasons}
        next="honours-national"
        rtl={rtl}
        copy={{
          entrance: t('museum_entrance'),
          title: t('museum_title', { count: LEAGUE.count }),
          accent: t('museum_title_accent'),
          lamp: t('museum_lamp', range),
          lit: t('museum_lit', { count: LEAGUE.count, ...range }),
          pennants: t('museum_pennants', { count: LEAGUE.count }),
          pennantLabels: seasons.map((season, i) => t('museum_pennant', { n: i + 1, season })),
          scroll: t('museum_scroll'),
        }}
      />
      <NationalShowcase
        id="honours-national"
        competitions={NATIONAL}
        lang={lang}
        copy={{ kicker: t('museum_national_kicker'), title: t('museum_national_title'), photoSoon: t('museum_photo_soon') }}
      />
      <WorldSlider
        id="honours-international"
        rtl={rtl}
        slides={INTERNATIONAL.map((c) => ({
          id: c.id,
          name: c.name[lang],
          count: c.count,
          seasons: c.seasons,
          image: c.image && { src: c.image.src, width: c.image.width, height: c.image.height, alt: c.image.alt[lang] },
        }))}
        copy={{
          kicker: t('museum_world_kicker'),
          title: t('museum_world_title'),
          region: t('museum_slider'),
          prev: t('museum_prev'),
          next: t('museum_next'),
          photoSoon: t('museum_photo_soon_long'),
          slideLabels: INTERNATIONAL.map((c, i) => t('museum_slide', { n: i + 1, total: INTERNATIONAL.length, name: c.name[lang] })),
          dotLabels: INTERNATIONAL.map((c, i) => t('museum_goto', { n: i + 1, name: c.name[lang] })),
        }}
      />
      <a href="#identity" className="group block bg-[#c63a37] px-4 py-16 text-center text-white lg:py-[72px]">
        <span className="block font-plaque text-[22px] font-semibold italic text-[#ffe6c7] rtl:not-italic">{t('museum_end')}</span>
        <span className="mt-1.5 inline-flex items-center gap-3 font-condensed text-4xl font-extrabold uppercase italic leading-none rtl:not-italic sm:text-[56px]">
          {t('museum_continue')}
          <span aria-hidden className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1">
            →
          </span>
        </span>
      </a>
    </section>
  );
}
