import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { directionsUrl, mapEmbedUrl, telHref, type StoreLocation } from '@/lib/store';
import { ArrowIcon, ExternalIcon, PinIcon } from './icons';
import { LazyMap } from './LazyMap';

/**
 * One physical store: its shop-front photograph (or, until the club supplies one, its map), where it
 * is, when it opens, how to call and how to get there.
 */
export function StoreCard({ store, index }: { store: StoreLocation; index: number }) {
  const t = useTranslations('store');
  const titleId = `store-${store.id}`;

  return (
    <article aria-labelledby={titleId} className="group flex flex-col bg-surface">
      <div className="relative aspect-[4/3] overflow-hidden bg-wydad-burgundy lg:aspect-[5/4]">
        {store.photo ? (
          <Image
            src={store.photo.src}
            alt={t('photo_alt', { name: store.name })}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            style={{ objectPosition: store.photo.position }}
            className="object-cover transition-transform duration-[900ms] ease-out can-hover:group-hover:scale-[1.035] motion-reduce:transition-none"
          />
        ) : (
          // OpenStreetMap, loaded only when the card nears the screen
          <LazyMap src={mapEmbedUrl(store)} title={t('map_title', { name: store.name })} className="h-full w-full bg-surface-secondary" />
        )}
        <span aria-hidden className="pointer-events-none absolute start-0 top-0 bg-wydad-logo px-3.5 py-2 font-condensed text-xl font-extrabold leading-none text-white">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <div className="flex flex-1 flex-col border-x border-b border-border px-5 pb-6 pt-6 sm:px-8 sm:pb-8 sm:pt-7">
        <p className="flex items-center gap-1.5 font-condensed text-sm font-bold uppercase tracking-[0.16em] text-wydad-red">
          <PinIcon />
          {store.district} · {store.city}
        </p>
        <h3 id={titleId} className="mt-2.5 font-condensed text-[2rem] font-extrabold uppercase leading-[0.95] text-fg sm:text-[2.6rem]">
          {store.name}
        </h3>

        <dl className="mt-6 divide-y divide-border border-y border-border text-[0.95rem]">
          <div className="grid grid-cols-[6.5rem_1fr] gap-3 py-3.5 sm:grid-cols-[7.5rem_1fr]">
            <dt className="pt-0.5 font-condensed text-sm font-bold uppercase tracking-[0.12em] text-fg-muted">{t('address')}</dt>
            <dd>
              <a href={store.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-fg underline decoration-border decoration-1 underline-offset-4 transition-colors can-hover:hover:text-wydad-red can-hover:hover:decoration-wydad-red">
                <address className="not-italic">
                  {store.address.map((line) => (
                    <span key={line} className="block">{line}</span>
                  ))}
                </address>
                <span className="sr-only"> {t('new_tab')}</span>
              </a>
            </dd>
          </div>
          <div className="grid grid-cols-[6.5rem_1fr] gap-3 py-3.5 sm:grid-cols-[7.5rem_1fr]">
            <dt className="pt-0.5 font-condensed text-sm font-bold uppercase tracking-[0.12em] text-fg-muted">{t('hours')}</dt>
            <dd className="text-fg">
              {t('every_day')} · <span dir="ltr" className="whitespace-nowrap">{store.hours.opens} – {store.hours.closes}</span>
            </dd>
          </div>
          <div className="grid grid-cols-[6.5rem_1fr] gap-3 py-3.5 sm:grid-cols-[7.5rem_1fr]">
            <dt className="pt-0.5 font-condensed text-sm font-bold uppercase tracking-[0.12em] text-fg-muted">{t('phone')}</dt>
            <dd>
              <a
                href={telHref(store.phone)}
                aria-label={t('call', { name: store.name, phone: store.phone })}
                className="font-semibold text-fg underline decoration-border decoration-1 underline-offset-4 transition-colors can-hover:hover:text-wydad-red can-hover:hover:decoration-wydad-red"
              >
                <span dir="ltr">{store.phone}</span>
              </a>
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-7">
          <a
            href={directionsUrl(store)}
            target="_blank"
            rel="noopener noreferrer"
            className="group/btn inline-flex min-h-12 items-center gap-2.5 rounded-sm bg-wydad-logo px-6 font-condensed text-lg font-bold uppercase tracking-[0.06em] text-white transition-colors can-hover:hover:bg-wydad-red-hover"
          >
            {t('directions')}
            <ArrowIcon className="transition-transform duration-300 motion-safe:group-hover/btn:translate-x-0.5 motion-safe:rtl:group-hover/btn:-translate-x-0.5" />
            <span className="sr-only"> {t('new_tab')}</span>
          </a>
          <a
            href={store.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 font-condensed text-base font-bold uppercase tracking-[0.08em] text-fg underline decoration-wydad-red decoration-2 underline-offset-[6px] transition-colors can-hover:hover:text-wydad-red"
          >
            {t('open_maps')}
            <ExternalIcon />
            <span className="sr-only"> {t('new_tab')}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
