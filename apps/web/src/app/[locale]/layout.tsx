import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, rtlLocales, type Locale } from '@/i18n/config';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { getSiteSettings } from '@/lib/cms/site';
import { SITE_URL } from '@/lib/links';
import { ALLOW_INDEXING } from '@/lib/indexing';
import { Analytics } from '@vercel/analytics/next';
import '@/app/globals.css';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const [t, tHome, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'common' }),
    getTranslations({ locale, namespace: 'home' }),
    getSiteSettings(locale),
  ]);
  const description = settings.seoDescription ?? tHome('hero_subtitle');

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      template: `%s | ${t('club_name')}`,
      default: settings.seoTitle ?? t('club_name'),
    },
    description,
    // Pages that set their own image (articles, videos, Bounou) replace this one
    openGraph: {
      type: 'website',
      siteName: t('club_name'),
      locale: locale === 'ar' ? 'ar_MA' : locale === 'fr' ? 'fr_MA' : 'en_GB',
      description,
      images: [{ url: '/images/og-default.jpg', width: 1200, height: 630, alt: t('club_name') }],
    },
    twitter: { card: 'summary_large_image' },
    // Not indexed before the public launch (lib/indexing.ts)
    ...(ALLOW_INDEXING ? {} : { robots: { index: false, follow: false } }),
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const isRtl = rtlLocales.includes(locale as Locale);

  return (
    <html lang={locale} dir={isRtl ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,600;1,700;1,800&family=Cairo:wght@400;600;700;800&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Amiri:wght@400;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-surface text-fg antialiased transition-colors duration-200">
          <NextIntlClientProvider messages={messages}>
            <div className="flex min-h-screen flex-col">
              <AnnouncementBar />
              <Header />
              <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
              <Footer />
            </div>
          </NextIntlClientProvider>
          <Analytics />
      </body>
    </html>
  );
}
