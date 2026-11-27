import { useTranslations } from 'next-intl';
import { STORE } from '@/lib/store';
import { StoreCard } from './StoreCard';

/** The physical stores, one card each (data in lib/store.ts). The hero's button scrolls here. */
export function StoreLocator({ id }: { id: string }) {
  const t = useTranslations('store');

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-3xl">
          <h2 id={`${id}-title`} className="font-condensed text-5xl font-extrabold uppercase italic leading-[0.92] text-fg rtl:not-italic rtl:leading-tight sm:text-7xl">
            {t('stores_title')}
          </h2>
          <p className="mt-4 text-lg text-fg-secondary sm:text-xl">{t('stores_text')}</p>
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:mt-14 lg:gap-10">
          {STORE.locations.map((store, i) => (
            <StoreCard key={store.id} store={store} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
