/**
 * Search engines may index the site only when NEXT_PUBLIC_ALLOW_INDEXING=true. Until the public
 * launch it stays unset: every response carries `X-Robots-Tag: noindex, nofollow` (next.config.mjs),
 * pages say the same in their robots meta tag, robots.txt points to no sitemap and the sitemap is
 * empty. Read at build time: change the variable, then redeploy.
 */
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';
