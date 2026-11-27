import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LazyMap } from '@/components/store/LazyMap';
import { STORE, directionsUrl, mapEmbedUrl, telHref } from '@/lib/store';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'store' });
  return { title: STORE.name, description: t('intro') };
}

const arrow = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="rtl:rotate-180" aria-hidden>
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

function Icon({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0 text-wydad-red" aria-hidden>
      <path d={d} />
    </svg>
  );
}
const PIN = 'M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z';
const CLOCK = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4.5l3 1.8';
const PHONE = 'M5 4h3l1.5 4.5-2 1.3a12 12 0 0 0 6.7 6.7l1.3-2L20 16v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z';

/** Wydad Official Store: the two shops in Casablanca, no products yet (details in lib/store.ts) */
export default async function StorePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'store' });

  return (
    <div>
      <section className="relative overflow-hidden bg-surface-dark text-white">
        <div className="pointer-events-none absolute -end-24 -top-24 h-[480px] w-[480px] rounded-full bg-white/10 blur-[120px]" aria-hidden />
        <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 py-14 sm:flex-row sm:items-center sm:gap-10 sm:px-6 sm:py-20 lg:px-8">
          <Image src={STORE.logo.src} alt="" width={STORE.logo.width} height={STORE.logo.height} priority className="h-24 w-auto shrink-0 sm:h-32" />
          <div>
            <p className="font-condensed text-sm font-bold uppercase tracking-[0.16em] text-white/75">{t('kicker')}</p>
            <h1 className="mt-3 font-condensed text-5xl font-extrabold uppercase italic leading-none rtl:not-italic sm:text-7xl">{STORE.name}</h1>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 font-condensed text-sm font-bold uppercase tracking-[0.12em] text-wydad-logo">
              <span className="h-1.5 w-1.5 rounded-full bg-wydad-logo" aria-hidden />
              {t('online_soon')}
            </p>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{t('intro')}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="stores-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="stores-title" className="font-condensed text-4xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic sm:text-5xl">
          {t('stores_title')}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {STORE.locations.map((store) => (
            <article key={store.id} aria-labelledby={`store-${store.id}`} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
              {/* OpenStreetMap, loaded only when the card nears the screen */}
              <LazyMap src={mapEmbedUrl(store)} title={t('map_title', { name: store.name })} className="aspect-[16/10] w-full bg-surface-secondary" />
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <h3 id={`store-${store.id}`} className="font-condensed text-3xl font-extrabold uppercase leading-none text-fg">
                  {store.name}
                </h3>
                <dl className="mt-5 space-y-3 text-fg-secondary">
                  <div className="flex gap-3">
                    <dt className="sr-only">{t('address')}</dt>
                    <Icon d={PIN} />
                    <dd>
                      <address className="not-italic">
                        {store.address.map((line) => (
                          <span key={line} className="block">{line}</span>
                        ))}
                      </address>
                    </dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="sr-only">{t('hours')}</dt>
                    <Icon d={CLOCK} />
                    <dd>
                      {t('every_day')} · <span dir="ltr">{store.hours.opens} – {store.hours.closes}</span>
                    </dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="sr-only">{t('phone')}</dt>
                    <Icon d={PHONE} />
                    <dd>
                      <a href={telHref(store.phone)} className="font-semibold text-fg underline-offset-4 hover:text-wydad-red hover:underline" aria-label={t('call', { name: store.name, phone: store.phone })}>
                        <span dir="ltr">{store.phone}</span>
                      </a>
                    </dd>
                  </div>
                </dl>
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-7">
                  <a
                    href={directionsUrl(store)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded bg-wydad-logo px-5 font-condensed text-lg font-bold uppercase text-white hover:bg-wydad-red-hover"
                  >
                    {t('directions')}
                    {arrow}
                    <span className="sr-only"> {t('new_tab')}</span>
                  </a>
                  <a href={store.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-fg-secondary underline underline-offset-4 hover:text-wydad-red">
                    {t('open_maps')}
                    <span className="sr-only"> {t('new_tab')}</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="store-instagram" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-6 rounded-2xl bg-surface-secondary p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div>
            <h2 id="store-instagram" className="font-condensed text-3xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic">
              {t('instagram_title')}
            </h2>
            <p className="mt-3 text-fg-secondary">
              {t('instagram_text')} <span dir="ltr" className="font-semibold text-fg">@{STORE.instagram.handle}</span>
            </p>
          </div>
          <a
            href={STORE.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded bg-wydad-logo px-6 font-condensed text-lg font-bold uppercase text-white hover:bg-wydad-red-hover"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            {t('instagram_cta')}
            <span className="sr-only"> {t('new_tab')}</span>
          </a>
        </div>
      </section>
    </div>
  );
}
