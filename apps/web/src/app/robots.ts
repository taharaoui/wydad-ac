import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/links';
import { ALLOW_INDEXING } from '@/lib/indexing';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/news/preview/', '/fr/news/preview/', '/en/news/preview/'] },
    // Before the public launch pages carry noindex instead: crawlers must be allowed to read it
    ...(ALLOW_INDEXING ? { sitemap: `${SITE_URL}/sitemap.xml` } : {}),
  };
}
