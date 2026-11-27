import { useTranslations } from 'next-intl';
import { STORE } from '@/lib/store';
import { InstagramIcon } from './icons';

/** The store's Instagram account, last before the footer; the teaser's "stay connected" leads here */
export function StoreInstagram({ id }: { id: string }) {
  const t = useTranslations('store');

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col gap-8 border-t-4 border-wydad-logo pt-10 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-5">
            <span className="grid h-14 w-14 shrink-0 place-items-center bg-wydad-logo text-white" aria-hidden>
              <InstagramIcon className="h-7 w-7" />
            </span>
            <div>
              <h2 id={`${id}-title`} className="font-condensed text-4xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic rtl:leading-tight sm:text-5xl">
                {t('instagram_title')}
              </h2>
              <p className="mt-3 max-w-xl text-lg text-fg-secondary">{t('instagram_text')}</p>
              <p className="mt-1 font-semibold text-fg" dir="ltr">
                @{STORE.instagram.handle}
              </p>
            </div>
          </div>
          <a
            href={STORE.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 shrink-0 items-center gap-2.5 self-start rounded-sm bg-wydad-logo px-6 font-condensed text-lg font-bold uppercase tracking-[0.06em] text-white transition-colors can-hover:hover:bg-wydad-red-hover md:self-auto"
          >
            <InstagramIcon className="h-5 w-5" />
            {t('instagram_cta')}
            <span className="sr-only"> {t('new_tab')}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
