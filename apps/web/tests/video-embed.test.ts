import { test } from 'node:test';
import assert from 'node:assert/strict';
import { videoEmbedUrl } from '../src/lib/video-embed';

test('YouTube links become no-cookie embeds', () => {
  for (const url of ['https://www.youtube.com/watch?v=aBcDeF12345', 'https://youtu.be/aBcDeF12345', 'https://www.youtube.com/shorts/aBcDeF12345', 'https://m.youtube.com/watch?v=aBcDeF12345&t=3']) {
    assert.equal(videoEmbedUrl(url), 'https://www.youtube-nocookie.com/embed/aBcDeF12345?rel=0', url);
  }
});

test('Vimeo links become do-not-track embeds', () => {
  assert.equal(videoEmbedUrl('https://vimeo.com/123456789'), 'https://player.vimeo.com/video/123456789?dnt=1');
  assert.equal(videoEmbedUrl('https://player.vimeo.com/video/123456789'), 'https://player.vimeo.com/video/123456789?dnt=1');
});

test('anything else gives no embed', () => {
  for (const url of [undefined, '', 'not a url', 'http://youtu.be/aBcDeF12345', 'https://evil.example/watch?v=aBcDeF12345', 'https://www.youtube.com/watch?v=x', 'javascript:alert(1)', 'https://www.youtube.com/watch?v="><script>']) {
    assert.equal(videoEmbedUrl(url), null, String(url));
  }
});
