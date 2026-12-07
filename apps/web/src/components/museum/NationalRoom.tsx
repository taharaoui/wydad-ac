import { useTranslations } from 'next-intl';
import { NATIONAL, type Lang } from '@/lib/palmares';
import { InternationalSlider } from './InternationalSlider';
import { sliderLabels, toSlides } from './slides';

/**
 * B. The national trophy room, laid out like the international one: its title, then one trophy per
 * screen (the league first), each standing large behind its name and seasons.
 */
export function NationalRoom({ lang }: { lang: Lang }) {
  const t = useTranslations('museum');
  const slides = toSlides(NATIONAL, lang, t);

  return (
    <section id="salle-nationale" aria-labelledby="salle-nationale-title" className="scroll-mt-20 bg-museum-hall text-museum-ivory">
      <header className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 sm:pt-32">
        <p className="font-body text-[11px] font-medium uppercase tracking-[0.36em] text-museum-champagne sm:text-xs rtl:tracking-normal">{t('room_label')}</p>
        <h2 id="salle-nationale-title" className="mt-4 font-serif text-4xl font-medium leading-tight sm:text-6xl">
          {t('room_title')}
        </h2>
      </header>
      <InternationalSlider slides={slides} labels={sliderLabels(t('national_slider'), slides.length, t)} />
    </section>
  );
}
