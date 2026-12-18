import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getVideos, VIDEOS } from '../src/lib/videos';

const entry = (id: string, title: string, kind: 'watch' | 'shorts', published: string) => `<entry>
  <yt:videoId>${id}</yt:videoId>
  <title>${title}</title>
  <link rel="alternate" href="https://www.youtube.com/${kind === 'shorts' ? `shorts/${id}` : `watch?v=${id}`}"/>
  <published>${published}</published>
</entry>`;

test('Shorts from the channel feed are left out, videos are kept', async () => {
  const xml = `<feed>${[
    entry('short1', 'JABRANE. ALL FIGHT. 🔥', 'shorts', '2026-12-17T18:00:00+00:00'),
    entry('short2', '14 December 2026', 'shorts', '2026-12-14T20:00:00+00:00'),
    entry('video1', 'Inside The Match | Wydad AC 0-0 MAS', 'watch', '2026-12-14T21:00:00+00:00'),
    entry('video2', 'Locker room #shorts', 'watch', '2026-12-13T21:00:00+00:00'),
  ].join('')}</feed>`;
  globalThis.fetch = (async () => new Response(xml)) as typeof fetch;
  const ids = (await getVideos()).map((v) => v.id);
  assert.equal(ids[0], 'video1');
  for (const id of ['short1', 'short2', 'video2']) assert.ok(!ids.includes(id), id);
  assert.equal(ids.length, VIDEOS.length + 1);
});
