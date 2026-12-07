import { useTranslations } from 'next-intl';
import { GALLERIES, HONOURS, totalTitles, type Lang } from '@/lib/palmares';

/**
 * E. The Hall of Glory: every trophy counted, gallery by gallery, in large numerals on ivory, the
 * one light room of the visit.
 */
export function HallOfGlory({ lang }: { lang: Lang }) {
  const t = useTranslations('museum');
  const galleries = GALLERIES.map((g) => ({ key: g, honours: HONOURS.filter((h) => h.gallery === g) })).filter((g) => g.honours.length > 0);

  return (
    <section aria-labelledby="hall-of-glory" className="bg-museum-ivory text-museum-hall">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-36">
        <header className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <p className="font-body text-[11px] font-medium uppercase tracking-[0.36em] text-museum-burgundy sm:text-xs rtl:tracking-normal">{t('hall_label')}</p>
            <h2 id="hall-of-glory" className="mt-4 font-serif text-4xl font-medium leading-tight sm:text-6xl">
              {t('hall_title')}
            </h2>
          </div>
          <p className="font-serif text-2xl italic lining-nums text-museum-hall/70 rtl:not-italic">{t('hall_total', { count: totalTitles(HONOURS) })}</p>
        </header>

        <div className="mt-16 sm:mt-24">
          {galleries.map(({ key, honours }) => (
            <section key={key} aria-labelledby={`gallery-${key}`} className="grid gap-6 border-t border-museum-hall/80 py-10 sm:py-14 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-3">
                <h3 id={`gallery-${key}`} className="font-body text-xs font-semibold uppercase tracking-[0.3em] rtl:tracking-normal">
                  {t(`gallery_${key}`)}
                </h3>
                <p className="mt-2 font-body text-sm text-museum-hall/60">{t('titles', { count: totalTitles(honours) })}</p>
              </div>
              <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-9">
                {honours.map((h) => (
                  <li key={h.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-5 sm:grid-cols-[7rem_minmax(0,1fr)]">
                    <p className="text-end font-serif text-7xl font-medium leading-[0.8] text-museum-burgundy sm:text-8xl lining-nums">
                      {h.count}
                    </p>
                    <div>
                      <p className="font-serif text-2xl font-medium leading-tight">{h.name[lang]}</p>
                      <p className="sr-only">{t('titles', { count: h.count })}</p>
                      <p className="mt-2 font-body text-sm leading-relaxed tabular-nums text-museum-hall/60">
                        {h.seasons.map((s, i) => (
                          <span key={s}>
                            {i > 0 && ' · '}
                            <bdi dir="ltr">{s}</bdi>
                          </span>
                        ))}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
