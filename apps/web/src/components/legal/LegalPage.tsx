import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export type LegalDoc = 'legal_notice' | 'privacy' | 'cookies';

interface Section {
  h: string;
  p?: string[];
  list?: string[];
}

export const LEGAL_PATHS: Record<LegalDoc, string> = {
  legal_notice: '/mentions-legales',
  privacy: '/confidentialite',
  cookies: '/cookies',
};

/** The templates exist in French and English; the Arabic site shows the French one, with a notice */
const contentLocale = (locale: string) => (locale === 'en' ? 'en' : 'fr');

/** Title of a legal page in the page's language (the footer's link labels) */
export async function legalTitle(doc: LegalDoc, locale: string) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  return t(doc);
}

/** "[À COMPLÉTER PAR LE CLUB : …]" / "[TO BE COMPLETED BY THE CLUB: …]" placeholders, highlighted */
const PLACEHOLDER = /(\[(?:À COMPLÉTER|TO BE COMPLETED)[^\]]*\])/;

function Text({ children }: { children: string }) {
  return (
    <>
      {children.split(PLACEHOLDER).map((part, i) =>
        PLACEHOLDER.test(part) ? (
          <mark key={i} className="rounded bg-accent-gold-bg px-1 font-medium text-fg [box-decoration-break:clone]">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** A legal page: the template banner, its sections, and links to the other two pages */
export async function LegalPage({ doc, locale }: { doc: LegalDoc; locale: string }) {
  const lang = contentLocale(locale);
  const t = await getTranslations({ locale: lang, namespace: 'legal' });
  const tAr = locale === 'ar' ? await getTranslations({ locale: 'ar', namespace: 'legal' }) : null;
  const tFooter = await getTranslations({ locale, namespace: 'footer' });
  const sections = t.raw(`${doc}.sections`) as Section[];
  const others = (Object.keys(LEGAL_PATHS) as LegalDoc[]).filter((d) => d !== doc);

  return (
    <article className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-6 lg:pt-16">
      {tAr && (
        <p className="mb-6 rounded-xl border border-border bg-surface-secondary px-4 py-3 text-base text-fg" dir="rtl">
          {tAr('ar_notice')}{' '}
          <Link href={LEGAL_PATHS[doc]} locale="en" className="font-semibold text-wydad-red underline underline-offset-2">
            {tAr('ar_notice_en')}
          </Link>
        </p>
      )}
      <div lang={lang} dir="ltr">
        <h1 className="font-condensed text-5xl font-extrabold uppercase italic leading-[0.95] text-fg sm:text-6xl">{t(`${doc}.title`)}</h1>
        <p className="mt-6 text-xl leading-relaxed text-fg">{t(`${doc}.intro`)}</p>

        <div role="note" className="mt-8 rounded-xl border border-accent-gold/40 bg-accent-gold-bg px-5 py-4 text-base leading-relaxed text-fg">
          <p className="font-semibold">{t('template_badge')}</p>
          <p className="mt-1">{t('template_notice')}</p>
        </div>

        <div className="mt-10 space-y-10 text-lg leading-relaxed text-fg-secondary">
          {sections.map((s) => (
            <section key={s.h}>
              <h2 className="font-condensed text-3xl font-extrabold uppercase italic leading-none text-fg">
                {s.h}
              </h2>
              {s.p?.map((para, i) => (
                <p key={i} className="mt-4">
                  <Text>{para}</Text>
                </p>
              ))}
              {s.list && (
                <ul className="mt-4 list-disc space-y-2 ps-6 marker:text-wydad-red">
                  {s.list.map((item, i) => (
                    <li key={i}>
                      <Text>{item}</Text>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <p className="mt-12 text-sm text-fg-secondary">
          <Text>{t('updated')}</Text>
        </p>
      </div>

      <nav aria-label={t('see_also')} className="mt-10 border-t border-border pt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-fg-secondary">{tFooter('legal_title')}</h2>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {others.map((d) => (
            <li key={d}>
              <Link href={LEGAL_PATHS[d]} className="text-base font-semibold text-wydad-red underline-offset-4 hover:underline">
                {tFooter(d)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
