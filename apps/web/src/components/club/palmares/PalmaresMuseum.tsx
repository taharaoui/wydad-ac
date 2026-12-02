import { getTranslations } from 'next-intl/server';
import { AFRICAN_NIGHTS, CATEGORIES, CHAMPIONS_LEAGUE, CHRONOLOGY, DECADES, LEAGUE, NATIONAL, PALMARES, totalTitles, type Category } from '@/lib/palmares';
import { PalmaresHero } from './PalmaresHero';
import { MuseumHall } from './MuseumHall';
import { AfricanNights } from './AfricanNights';
import { Chronicle } from './Chronicle';
import { TrophyRoom } from './TrophyRoom';

type Lang = 'ar' | 'fr' | 'en';

const CH = { morocco: 'honours-morocco', africa: 'honours-africa', timeline: 'honours-timeline', room: 'honours-room' };

/**
 * The club's honours as a visit in four chapters, after an entrance on the supporters: the league
 * titles in a dark hall lit by the visitor's lamp, the African nights, the timeline by decade and
 * the trophy room. Every number, year and story comes from lib/palmares.ts (itself built on the
 * club's history in lib/club-info.ts).
 */
export async function PalmaresMuseum({ locale, lang }: { locale: string; lang: Lang }) {
  const t = await getTranslations({ locale, namespace: 'club' });
  const rtl = locale === 'ar';
  const seasons = LEAGUE.seasons;
  const range = { first: seasons[0], last: seasons[seasons.length - 1] };
  const total = totalTitles(PALMARES);
  const throne = NATIONAL.find((c) => c.id === 'throne-cup')!;
  const n = (chunks: React.ReactNode) => <b>{chunks}</b>;

  return (
    <section id="honours" aria-labelledby="honours-title">
      <PalmaresHero
        total={total}
        copy={{
          kicker: t('honours_kicker'),
          title: t('honours_hero_title', { total }),
          accent: t('honours_hero_accent', { first: CHRONOLOGY[0].year, last: CHRONOLOGY[CHRONOLOGY.length - 1].year }),
          legacy: t.rich('honours_hero_legacy', { n, league: LEAGUE.count, africa: CHAMPIONS_LEAGUE.count, throne: throne.count }),
          photoAlt: t('honours_hero_photo_alt'),
          photoCaption: t('honours_hero_photo_caption'),
          chapters: t('honours_chapters'),
          nav: [
            { href: `#${CH.morocco}`, label: t('honours_ch_morocco') },
            { href: `#${CH.africa}`, label: t('honours_ch_africa') },
            { href: `#${CH.timeline}`, label: t('honours_ch_timeline') },
            { href: `#${CH.room}`, label: t('honours_ch_room') },
          ],
        }}
      />

      <MuseumHall
        id={CH.morocco}
        count={LEAGUE.count}
        seasons={seasons}
        next={CH.africa}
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

      <AfricanNights
        id={CH.africa}
        nights={AFRICAN_NIGHTS}
        trophy={CHAMPIONS_LEAGUE.image!}
        lang={lang}
        copy={{
          kicker: t('honours_africa_kicker'),
          title: t('honours_africa_title', { count: CHAMPIONS_LEAGUE.count }),
          intro: t('honours_africa_intro', { years: AFRICAN_NIGHTS.map((a) => a.year).join(', ') }),
          trophy: t('honours_africa_trophy'),
          stadiumAlt: t('honours_stadium_alt'),
          stadiumCaption: t('honours_stadium_caption'),
        }}
      />

      <Chronicle
        id={CH.timeline}
        decades={DECADES.map((d) => ({
          start: d.start,
          label: t('honours_decade', { decade: d.start }),
          count: t('honours_decade_titles', { count: d.titles.length }),
          titles: d.titles.map((x) => ({ key: `${x.competition.id}-${x.season}`, year: x.year, season: x.season, name: x.competition.name[lang], national: x.competition.scope === 'national' })),
          milestones: d.milestones.map((m) => ({ year: m.year, title: m.title[lang], text: m.text[lang] })),
        }))}
        copy={{
          kicker: t('honours_timeline_kicker'),
          title: t('honours_timeline_title'),
          intro: t('honours_timeline_intro', { total }),
          decades: t('honours_decades'),
          prev: t('honours_prev_decade'),
          next: t('honours_next_decade'),
          national: t('honours_scope_national'),
          international: t('honours_scope_international'),
        }}
      />

      <TrophyRoom
        id={CH.room}
        competitions={PALMARES}
        lang={lang}
        copy={{
          kicker: t('honours_room_kicker'),
          title: t('honours_room_title'),
          categories: Object.fromEntries(CATEGORIES.map((c) => [c, t(`honours_cat_${c}`)])) as Record<Category, string>,
        }}
      />

      <a href="#identity" className="group block bg-[#c63a37] px-4 py-16 text-center text-white lg:py-[72px]">
        <span className="block font-plaque text-[22px] font-semibold italic text-[#ffe6c7] rtl:not-italic">{t('museum_end')}</span>
        <span className="mt-1.5 inline-flex items-center gap-3 font-condensed text-4xl font-extrabold uppercase italic leading-none rtl:not-italic sm:text-[56px]">
          {t('museum_continue')}
          <span aria-hidden className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-1">
            →
          </span>
        </span>
      </a>
    </section>
  );
}
