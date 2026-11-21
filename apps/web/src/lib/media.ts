/**
 * Images from Instagram and Facebook CDNs refuse to load on other sites (Cross-Origin-Resource-Policy),
 * so they go through /api/media. Every other source is loaded as is.
 */
const PROXIED_HOSTS = ['cdninstagram.com', 'fbcdn.net'];

export function isProxiedHost(hostname: string): boolean {
  return PROXIED_HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`));
}

/** URL the browser should load for this image source */
export function mediaSrc(src: string): string {
  if (!src.startsWith('https://')) return src;
  try {
    return isProxiedHost(new URL(src).hostname) ? `/api/media?url=${encodeURIComponent(src)}` : src;
  } catch {
    return src;
  }
}
