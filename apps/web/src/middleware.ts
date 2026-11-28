import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { locales, defaultLocale } from './i18n/config';
import { adminMiddleware } from './lib/supabase/middleware';
import { retired, splitLocale } from './lib/retired-routes';

const intl = createMiddleware({
  locales,
  defaultLocale,
  // Arabic is default — wydadac.ma/ shows Arabic, wydadac.ma/fr/ shows French
  localePrefix: 'as-needed',
});

export default function middleware(request: NextRequest) {
  // The admin lives outside the localized site: session check instead of locale routing
  if (request.nextUrl.pathname === '/admin' || request.nextUrl.pathname.startsWith('/admin/')) return adminMiddleware(request);
  // A feature taken off the site (lib/retired-routes.ts): the home page in the same language, temporarily
  const { locale, path } = splitLocale(request.nextUrl.pathname, locales);
  if (retired.path(path)) {
    const home = request.nextUrl.clone();
    home.pathname = locale && locale !== defaultLocale ? `/${locale}` : '/';
    home.search = '';
    return NextResponse.redirect(home, 307);
  }
  return intl(request);
}

export const config = {
  // Match all pathnames except Next.js internals and static files
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
