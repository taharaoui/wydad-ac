/**
 * Embed address of an article's video: YouTube (no-cookie domain) or Vimeo (do-not-track). Anything
 * else gives null, and the page shows the lead image instead.
 */
export function videoEmbedUrl(url: string | undefined): string | null {
  if (!url) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:') return null;
  const host = u.hostname.replace(/^www\./, '');
  const id = (v: string | null | undefined) => (v && /^[\w-]{6,20}$/.test(v) ? v : null);
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    const yt = id(u.searchParams.get('v')) ?? id(u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1]);
    return yt ? `https://www.youtube-nocookie.com/embed/${yt}?rel=0` : null;
  }
  if (host === 'youtu.be') {
    const yt = id(u.pathname.slice(1));
    return yt ? `https://www.youtube-nocookie.com/embed/${yt}?rel=0` : null;
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const vm = u.pathname.match(/(?:^|\/)(\d{6,12})(?:\/|$)/)?.[1];
    return vm ? `https://player.vimeo.com/video/${vm}?dnt=1` : null;
  }
  return null;
}
