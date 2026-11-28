import { isProxiedHost } from '@/lib/media';

/** Instagram and Facebook CDN images, relayed so they display on this site (see lib/media.ts) */
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get('url') ?? '';
  let source: URL;
  try {
    source = new URL(raw);
  } catch {
    return new Response('Bad url', { status: 400 });
  }
  if (source.protocol !== 'https:' || !isProxiedHost(source.hostname)) return new Response('Host not allowed', { status: 400 });

  const upstream = await fetch(source, { headers: { 'User-Agent': 'Mozilla/5.0' }, cache: 'no-store', redirect: 'error' }).catch(() => null);
  const type = upstream?.headers.get('content-type') ?? '';
  if (!upstream?.ok || !type.startsWith('image/')) return new Response('Image unavailable', { status: 502 });

  return new Response(upstream.body, {
    headers: {
      'Content-Type': type,
      // CDN URLs are signed and never change content; the edge keeps them for a week
      'Cache-Control': 'public, max-age=86400, s-maxage=604800, immutable',
    },
  });
}
