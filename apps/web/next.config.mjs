import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig = {
  // One build worker: pages share TheStatsAPI responses through the data cache instead of
  // fetching in parallel past the 12 requests/minute limit
  experimental: { cpus: 1 },
  // A page may wait out the API rate limit (~65 s) during the build: give it room before Next retries
  staticPageGenerationTimeout: 180,
  // Images load from their source (Goal API, YouTube, Supabase, Shopify, ticketing S3); Instagram and
  // Facebook ones through /api/media. See src/lib/image-loader.ts
  images: { loader: 'custom', loaderFile: './src/lib/image-loader.ts' },
  // Before the public launch every response (pages, API, images, files) asks not to be indexed.
  // NEXT_PUBLIC_ALLOW_INDEXING=true at launch lifts it, with src/lib/indexing.ts
  async headers() {
    if (process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true') return [];
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
  },
  // The store's old placeholder (still the href of its CMS menu rows) leads to the store page
  async redirects() {
    return [
      { source: '/coming-soon/store', destination: '/boutique', permanent: false },
      { source: '/:locale(ar|fr|en)/coming-soon/store', destination: '/:locale/boutique', permanent: false },
      // The French word for the news pages leads to them (the site's paths are in English)
      { source: '/actualites/:slug*', destination: '/news/:slug*', permanent: true },
      { source: '/:locale(ar|fr|en)/actualites/:slug*', destination: '/:locale/news/:slug*', permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);
