import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import imageLoader, { jerseyVariant } from '../src/lib/image-loader';
import { isProxiedHost, mediaSrc } from '../src/lib/media';
import { GET } from '../src/app/api/media/route';

test('images never go through the metered Vercel optimizer (402 regression)', () => {
  for (const src of ['/images/membership/gold-bounou.jpg', 'https://media.goal-api.com/badges/1.jpg', 'https://i.ytimg.com/vi/x/hqdefault.jpg']) {
    assert.equal(imageLoader({ src, width: 640 }), src);
  }
});

test('shirt mockups load the smallest exported copy that covers the requested width', () => {
  assert.equal(imageLoader({ src: '/assets/jerseys/back-10.webp', width: 384 }), '/assets/jerseys/back-10-480.webp');
  assert.equal(imageLoader({ src: '/assets/jerseys/back-10.webp', width: 640 }), '/assets/jerseys/back-10-960.webp');
  assert.equal(imageLoader({ src: '/assets/jerseys/back-10.webp', width: 1920 }), '/assets/jerseys/back-10.webp');
  assert.equal(jerseyVariant('/assets/players/x.webp', 480), null);
  // The fronts the squad cards turn from, and every copy the loader can ask for, exist
  assert.ok(fs.existsSync(path.join(process.cwd(), 'public', 'assets', 'jerseys', 'front.webp')), 'front.webp');
  assert.ok(fs.existsSync(path.join(process.cwd(), 'public', 'jerseys', 'gk-front.webp')), 'gk-front.webp');
  for (const folder of ['assets/jerseys', 'jerseys']) {
    const dir = path.join(process.cwd(), 'public', folder);
    for (const file of fs.readdirSync(dir).filter((f) => /^[a-z0-9-]+\.webp$/.test(f) && !/-\d+\.webp$/.test(f))) {
      for (const width of [100, 700, 2000]) {
        const url = jerseyVariant(`/${folder}/${file}`, width)!;
        assert.ok(fs.existsSync(path.join(process.cwd(), 'public', url)), url);
      }
    }
  }
});

test('every file the Gold card film (membership page and home case) plays or shows exists', () => {
  const read = (name: string) => fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'gold', name), 'utf8');
  // The home case shows the membership page's film itself
  assert.match(read('GoldVitrine.tsx'), /<GoldCardStage /);
  const files = [...new Set(read('GoldCardStage.tsx').match(/\/(?:videos|images)\/[\w/-]+\.(?:webm|mp4|jpg|webp)/g) ?? [])];
  for (const ext of ['webm', 'mp4', 'jpg']) assert.ok(files.some((f) => f.endsWith(`.${ext}`)), `a .${ext} file is referenced`);
  for (const file of files) assert.ok(fs.existsSync(path.join(process.cwd(), 'public', file)), file);
});

test('Instagram and Facebook CDN images are relayed through /api/media', () => {
  const ig = 'https://scontent-iad3-1.cdninstagram.com/v/t51/1.jpg?oe=1&_nc=2';
  assert.equal(mediaSrc(ig), `/api/media?url=${encodeURIComponent(ig)}`);
  assert.ok(mediaSrc('https://scontent.xx.fbcdn.net/a.jpg').startsWith('/api/media?url='));
  assert.ok(!isProxiedHost('cdninstagram.com.evil.example'));
  assert.ok(!isProxiedHost('evilfbcdn.net'));
});

test('the media relay refuses any other host', async () => {
  for (const url of ['https://example.com/a.jpg', 'http://scontent.cdninstagram.com/a.jpg', 'not a url', 'https://cdninstagram.com.evil.example/a.jpg']) {
    const res = await GET(new Request(`http://localhost/api/media?url=${encodeURIComponent(url)}`));
    assert.equal(res.status, 400, url);
  }
});
