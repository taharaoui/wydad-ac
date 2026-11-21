import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/links';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/news/preview/', '/fr/news/preview/', '/en/news/preview/'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
