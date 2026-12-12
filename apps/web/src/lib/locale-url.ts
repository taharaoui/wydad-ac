import { defaultLocale } from '@/i18n/config';
import { SITE_URL } from '@/lib/links';

/** Site path in a language: Arabic, the default, has no prefix ("/news" ↔ "/fr/news") */
export const localePath = (locale: string, path: string) => `${locale === defaultLocale ? '' : `/${locale}`}${path}`;

/** Absolute address on the site's own domain (canonical, hreflang, Open Graph, JSON-LD) */
export const absoluteUrl = (locale: string, path: string) => `${SITE_URL}${localePath(locale, path)}`;

/** An image path made absolute on the site's domain; https addresses are kept */
export const absoluteAsset = (src: string) => (/^https?:\/\//.test(src) ? src : `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`);
