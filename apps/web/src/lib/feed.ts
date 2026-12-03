import type { NewsArticle } from '@/types';
import { getLatestNews } from '@/services/news';
import { getVideos, type Video } from '@/lib/videos';
import { localizeVideos } from '@/lib/video-titles';

/**
 * The home page's news: club articles and Wydad TV videos (YouTube) in one list, newest first. Each
 * new upload shows up in the news section and, being the latest item, in the hero.
 */
export type FeedItem =
  | { kind: 'article'; id: string; published_at: string; article: NewsArticle }
  | { kind: 'video'; id: string; published_at: string; video: Video };

/** Videos kept in the mix, so articles aren't pushed out by a busy upload day */
const MAX_VIDEOS = 4;

export async function getHomeFeed(limit = 9, locale?: string): Promise<FeedItem[]> {
  const [articles, videos] = await Promise.all([
    getLatestNews(limit, locale),
    // Video titles in the page's language (the channel only publishes one title per video)
    getVideos().then((all) => localizeVideos(all.slice(0, MAX_VIDEOS), locale ?? '')),
  ]);
  const items: FeedItem[] = [
    ...articles.map((article) => ({ kind: 'article' as const, id: `article-${article.id}`, published_at: article.published_at, article })),
    ...videos.map((video) => ({ kind: 'video' as const, id: `video-${video.id}`, published_at: video.published_at, video })),
  ];
  return items.sort((a, b) => b.published_at.localeCompare(a.published_at)).slice(0, limit);
}

/** Items that can lead the hero: they need a picture (every video has its thumbnail) */
export const hasPicture = (item: FeedItem) => item.kind === 'video' || !!item.article.cover_image_url;
