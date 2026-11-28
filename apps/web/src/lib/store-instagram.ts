import { fetchInstagramFeed, type InstagramFeed, type InstagramPost } from './instagram';
import { STORE } from './store';

const DIR = '/images/store/instagram';
const post = (shortcode: string, kind: InstagramPost['kind'], caption: string, width: number, height: number): InstagramPost => ({
  shortcode,
  kind,
  caption,
  image: `${DIR}/${shortcode}.jpg`,
  width,
  height,
  url: `https://www.instagram.com/p/${shortcode}/`,
});

/**
 * Local copy of @wydadofficialstore (public/images/store/instagram, 27 Nov 2026), shown when Instagram
 * refuses the live request. Its dated "Red Friday" offer is left out on purpose: a copy would keep
 * advertising it after it ends. Regenerate by re-reading https://www.instagram.com/wydadofficialstore/embed/.
 */
export const STORE_INSTAGRAM_SNAPSHOT: InstagramFeed = {
  profile: { username: STORE.instagram.handle, fullName: 'WYDAD OFFICIAL STORE', followers: 115620, posts: 71, avatar: `${DIR}/profile.jpg`, verified: false },
  posts: [
    post('DfmsqW2NjLc', 'video', 'Wear the badge. Own the style. 🖤🩶', 600, 1065),
    post('DfaQT0jliV4', 'carousel', 'The Third. 👊🖤🩶', 600, 801),
    post('DfaJXsxgIlJ', 'carousel', 'Nothing goes unnoticed. 🔎🩶', 600, 800),
    post('DfaCmoAB4X5', 'video', 'Elegance in every detail. Strength in every shade.', 600, 1067),
    post('DeSacvwDc61', 'carousel', 'Every detail counts 📌', 600, 800),
  ],
};

/** The store's profile and latest posts, live (hourly) or from the snapshot */
export async function getStoreInstagram(): Promise<InstagramFeed> {
  return (await fetchInstagramFeed(STORE.instagram.handle)) ?? STORE_INSTAGRAM_SNAPSHOT;
}
