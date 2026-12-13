import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { NewsArticle } from '../src/types';
import { formatDuration, layoutC, leadOf, storyHref, tabsWithNews } from '../src/lib/news-layout';

const story = (n: number, extra: Partial<NewsArticle> = {}): NewsArticle => ({
  id: `a${n}`,
  slug: `story-${n}`,
  title: { fr: `Story ${n}`, ar: `Story ${n}`, en: `Story ${n}` },
  excerpt: { fr: '', ar: '', en: '' },
  body: { fr: '', ar: '', en: '' },
  category: 'first_team',
  tab: 'football',
  // n = 1 is the newest
  published_at: new Date(Date.UTC(2026, 11, 12) - n * 3_600_000).toISOString(),
  read_time_minutes: 2,
  ...extra,
});
const many = (count: number, extra?: (n: number) => Partial<NewsArticle>) => Array.from({ length: count }, (_, i) => story(i + 1, extra?.(i + 1)));
const ids = (list: NewsArticle[]) => list.map((a) => a.id);

test('no story: no hero, no rail, no grid, no tabs', () => {
  assert.deepEqual(layoutC([], 'all'), { hero: null, rail: [], grid: [] });
  assert.deepEqual(tabsWithNews([]), []);
});

test('1 story: a single hero', () => {
  const l = layoutC(many(1), 'all');
  assert.equal(l.hero?.id, 'a1');
  assert.deepEqual(l.rail, []);
  assert.deepEqual(l.grid, []);
});

test('2 stories: hero and one rail item', () => {
  const l = layoutC(many(2), 'all');
  assert.equal(l.hero?.id, 'a1');
  assert.deepEqual(ids(l.rail), ['a2']);
  assert.deepEqual(l.grid, []);
});

test('3 to 5 stories: hero and rail, no grid', () => {
  for (const n of [3, 5]) {
    const l = layoutC(many(n), 'all');
    assert.equal(l.rail.length, n - 1);
    assert.deepEqual(l.grid, []);
  }
});

test('6 stories: the grid appears with what is left', () => {
  const l = layoutC(many(6), 'all');
  assert.deepEqual(ids(l.rail), ['a2', 'a3', 'a4', 'a5']);
  assert.deepEqual(ids(l.grid), ['a6']);
});

test('12 stories: hero, four in the rail, three in the grid, nothing repeated', () => {
  const l = layoutC(many(12), 'all');
  assert.equal(l.hero?.id, 'a1');
  assert.deepEqual(ids(l.rail), ['a2', 'a3', 'a4', 'a5']);
  assert.deepEqual(ids(l.grid), ['a6', 'a7', 'a8']);
});

test('the pinned story leads, the most recent pin when there are several, and is not repeated', () => {
  const list = many(8, (n) =>
    n === 5 ? { featured: true, pinned_at: '2026-12-01T10:00:00Z' } : n === 7 ? { featured: true, pinned_at: '2026-12-05T10:00:00Z' } : {},
  );
  assert.equal(leadOf(list)?.id, 'a7');
  const l = layoutC(list, 'all');
  assert.equal(l.hero?.id, 'a7');
  assert.ok(![...l.rail, ...l.grid].some((a) => a.id === 'a7'));
  assert.deepEqual(ids(l.rail), ['a1', 'a2', 'a3', 'a4']);
});

test('tabs: only those with stories; a tab shows its own stories and its own pin', () => {
  const list = [...many(3), story(10, { tab: 'club', featured: true, pinned_at: '2026-12-10T00:00:00Z' }), story(11, { tab: 'club' })];
  assert.deepEqual(tabsWithNews(list), ['all', 'football', 'club']);
  const club = layoutC(list, 'club');
  assert.equal(club.hero?.id, 'a10');
  assert.deepEqual(ids(club.rail), ['a11']);
  assert.deepEqual(layoutC(list, 'basket'), { hero: null, rail: [], grid: [] });
  // The club pin also leads "Tout"
  assert.equal(layoutC(list, 'all').hero?.id, 'a10');
});

test('a curated external item opens its source; an article opens its page', () => {
  assert.deepEqual(storyHref(story(1)), { href: '/news/story-1', external: false });
  assert.deepEqual(storyHref(story(2, { source_type: 'curated_external', external_url: 'https://example.org/x' })), { href: 'https://example.org/x', external: true });
});

test('video durations', () => {
  assert.equal(formatDuration(185), '3:05');
  assert.equal(formatDuration(3730), '1:02:10');
  assert.equal(formatDuration(undefined), undefined);
});
