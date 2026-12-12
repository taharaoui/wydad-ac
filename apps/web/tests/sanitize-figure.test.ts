import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://abc.supabase.co';
// Read when the module loads: set before importing it
const load = () => import('../src/lib/editorial/sanitize');

test('images of the site and of its storage are kept, with their caption', async () => {
  const { sanitizeArticleHtml, isOwnImage } = await load();
  const own = 'https://abc.supabase.co/storage/v1/object/public/news/2026/12/a.webp';
  assert.equal(
    sanitizeArticleHtml(`<figure><img src="${own}" alt="Le stade" onerror="x()"><figcaption>Le stade</figcaption></figure>`),
    `<figure><img src="${own}" alt="Le stade" loading="lazy" /><figcaption>Le stade</figcaption></figure>`,
  );
  assert.ok(isOwnImage('/images/news/a.jpg'));
});

test('outside images are removed, and their empty figure with them', async () => {
  const { sanitizeArticleHtml, isOwnImage } = await load();
  assert.equal(sanitizeArticleHtml('<figure><img src="https://evil.example/a.jpg" alt="x"><figcaption>c</figcaption></figure><p>ok</p>'), '<p>ok</p>');
  assert.equal(sanitizeArticleHtml('<p><img src="javascript:alert(1)">t</p>'), '<p>t</p>');
  assert.ok(!isOwnImage('/images/../secret'));
  assert.ok(!isOwnImage('https://abc.supabase.co.evil.example/storage/v1/object/public/a.jpg'));
});

test('scripts, iframes and attributes stay out', async () => {
  const { sanitizeArticleHtml } = await load();
  const out = sanitizeArticleHtml('<p style="color:red" onclick="x()">a</p><script>alert(1)</script><iframe src="https://x"></iframe>');
  assert.equal(out, '<p>a</p>');
});
