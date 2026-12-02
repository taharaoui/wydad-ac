/**
 * Lists the channel's videos (what the site shows: lib/videos getVideos(), snapshot + RSS feed)
 * whose title isn't yet in all three languages in src/data/video-title-overrides.json.
 *
 *   npm run videos:missing            readable list
 *   npm run videos:missing -- --json  JSON (id, original title, missing locales), e.g. to fill the file
 */
import { getVideos } from '@/lib/videos';
import { locales } from '@/i18n/config';
import overrides from '@/data/video-title-overrides.json';

const titles = overrides as Record<string, Partial<Record<string, string>>>;

async function main() {
  const videos = await getVideos();
  const missing = videos
    .map((v) => ({ id: v.id, published_at: v.published_at, title: v.title, missing: locales.filter((l) => !titles[v.id]?.[l]?.trim()) }))
    .filter((v) => v.missing.length > 0);

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(missing, null, 2));
    return;
  }
  if (missing.length === 0) {
    console.log(`All ${videos.length} videos have ar, fr and en titles.`);
    return;
  }
  console.log(`${missing.length} of ${videos.length} videos need titles in src/data/video-title-overrides.json:\n`);
  for (const v of missing) console.log(`${v.id}  [${v.missing.join(', ')}]  ${v.published_at.slice(0, 10)}  ${v.title}`);
  process.exitCode = 1;
}

main();
