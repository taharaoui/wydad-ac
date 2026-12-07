import { useTranslations } from 'next-intl';
import { INTERNATIONAL, type Lang } from '@/lib/palmares';
import { InternationalSlider } from './InternationalSlider';
import { sliderLabels, toSlides } from './slides';

/** C. The international room: its title, then one trophy per screen (InternationalSlider) */
export function InternationalRoom({ lang }: { lang: Lang }) {
  const t = useTranslations('museum');
  const slides = toSlides(INTERNATIONAL, lang, t);

  return (
    <section aria-labelledby="salle-internationale" className="border-t border-museum-champagne/10 bg-museum-hall text-museum-ivory">
      <header className="mx-auto max-w-7xl px-5 pt-24 sm:px-8 sm:pt-32">
        <p className="font-body text-[11px] font-medium uppercase tracking-[0.36em] text-museum-champagne sm:text-xs rtl:tracking-normal">{t('intl_label')}</p>
        <h2 id="salle-internationale" className="mt-4 font-serif text-4xl font-medium leading-tight sm:text-6xl">
          {t('intl_title')}
        </h2>
      </header>
      <InternationalSlider slides={slides} labels={sliderLabels(t('intl_slider'), slides.length, t)} />
    </section>
  );
}
