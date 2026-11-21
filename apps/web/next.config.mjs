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
};

export default withNextIntl(nextConfig);
