import { useTranslations } from 'next-intl';
import { InstagramStories } from '@/components/home/InstagramStories';
import type { InstagramFeed } from '@/lib/instagram';
import { STORE } from '@/lib/store';

/**
 * The store's Instagram account, previewed like the club's on the home page (phone, latest posts);
 * last before the footer, where the teaser's "stay connected" leads.
 */
export function StoreInstagram({ id, feed }: { id: string; feed: InstagramFeed }) {
  const t = useTranslations('store');

  return (
    <div id={id} className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <InstagramStories
        profile={feed.profile}
        posts={feed.posts}
        title={t('instagram_title')}
        subtitle={t('instagram_text')}
        url={STORE.instagram.url}
        bio={null}
        followLabel={t('instagram_cta')}
      />
    </div>
  );
}
