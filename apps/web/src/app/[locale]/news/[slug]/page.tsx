import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import type { NewsArticle } from '@/types';
import { getNewsBySlug, getLatestNews } from '@/services/news';
import { cmsTranslations } from '@/lib/cms/news';
import { absoluteAsset, absoluteUrl, localePath } from '@/lib/locale-url';
import { isoDuration } from '@/lib/news-layout';
import { videoEmbedUrl } from '@/lib/video-embed';
import { ArticleView } from '@/components/news/ArticleView';

/** Articles published later in the CMS render on first visit, then stay cached */
export const revalidate = 300;

type Params = { params: Promise<{ locale: string; slug: string }> };
const lang = (locale: string) => (locale === 'ar' || locale === 'fr' ? locale : 'en') as 'ar' | 'fr' | 'en';

export async function generateStaticParams() {
  // Each language lists its own articles (plus the older ones written in all three)
  const locales = ['ar', 'fr', 'en'];
  const lists = await Promise.all(locales.map((locale) => getLatestNews(50, locale)));
  return locales.flatMap((locale, i) => lists[i].filter((a) => a.source_type !== 'curated_external').map((article) => ({ locale, slug: article.slug })));
}

/** Language versions of the story, this one included, for hreflang */
async function versions(article: NewsArticle, locale: string) {
  const own = { language: article.language ?? locale, slug: article.slug };
  // An article written in all three languages has the same address in each
  if (!article.language) return ['ar', 'fr', 'en'].map((l) => ({ language: l, slug: article.slug }));
  return [own, ...(await cmsTranslations(article.translation_group_id, article.id))];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = await getNewsBySlug(slug, locale);
  if (!article || article.source_type === 'curated_external') return {};
  const l = lang(locale);
  const title = article.seo_title || article.title[l];
  const description = article.seo_description || article.excerpt[l];
  const url = absoluteUrl(locale, `/news/${article.slug}`);
  const image = article.og_image_url || article.cover_image_url;
  const images = image ? [{ url: absoluteAsset(image), alt: article.cover_alt || article.title[l] }] : undefined;
  const alternates = await versions(article, locale);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(alternates.map((v) => [v.language, absoluteUrl(v.language, `/news/${v.slug}`)])),
    },
    authors: [{ name: article.author || 'Wydad Athletic Club' }],
    openGraph: {
      type: 'article',
      title,
      description,
      url,
      publishedTime: article.published_at,
      modifiedTime: article.edited_at ?? article.published_at,
      section: article.category_label,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images: images?.map((i) => i.url) },
  };
}

/** Three stories to read next: same category first, then the same tab, then the latest */
function relatedTo(article: NewsArticle, list: NewsArticle[]) {
  const others = list.filter((a) => a.id !== article.id);
  const picked: NewsArticle[] = [];
  for (const pool of [others.filter((a) => a.category === article.category), others.filter((a) => a.tab === article.tab), others]) {
    for (const a of pool) if (picked.length < 3 && !picked.includes(a)) picked.push(a);
  }
  return picked;
}

export default async function ArticlePage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const article = await getNewsBySlug(slug, locale);
  // A curated external link has no page here: its cards open the source
  if (!article || article.source_type === 'curated_external') notFound();
  // An article written in one language is only shown in that language
  if (article.language && article.language !== locale) redirect(localePath(article.language, `/news/${article.slug}`));

  const t = await getTranslations({ locale, namespace: 'news' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const list = await getLatestNews(80, locale);
  // Same category, by date: the previous story is older, the next one newer
  const sameCategory = list.filter((a) => a.category === article.category).sort((a, b) => a.published_at.localeCompare(b.published_at));
  const at = sameCategory.findIndex((a) => a.id === article.id);
  const previous = at > 0 ? sameCategory[at - 1] : null;
  const next = at >= 0 && at < sameCategory.length - 1 ? sameCategory[at + 1] : null;

  const l = lang(locale);
  const url = absoluteUrl(locale, `/news/${article.slug}`);
  const image = article.og_image_url || article.cover_image_url;
  const embed = videoEmbedUrl(article.video_url);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title[l].slice(0, 110),
    description: article.excerpt[l] || undefined,
    image: image ? [absoluteAsset(image)] : undefined,
    datePublished: article.published_at,
    dateModified: article.edited_at ?? article.published_at,
    inLanguage: article.language ?? locale,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    articleSection: article.category_label,
    author: article.author ? { '@type': 'Person', name: article.author } : { '@type': 'Organization', name: t('byline_default') },
    publisher: { '@type': 'Organization', name: tCommon('club_name'), logo: { '@type': 'ImageObject', url: absoluteAsset('/images/wydad-crest.svg') } },
    video: embed
      ? {
          '@type': 'VideoObject',
          name: article.title[l],
          description: article.excerpt[l] || article.title[l],
          thumbnailUrl: image ? absoluteAsset(image) : undefined,
          uploadDate: article.published_at,
          embedUrl: embed,
          duration: article.video_duration ? isoDuration(article.video_duration) : undefined,
        }
      : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escaped so text from the CMS can never close the script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ArticleView article={article} locale={locale} extras={{ url, related: relatedTo(article, list), previous, next }} />
    </>
  );
}
