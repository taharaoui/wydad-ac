import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pruneMenu, retiredMatcher, splitLocale } from '../src/lib/retired-routes';
import type { MenuNode } from '../src/lib/navigation-config';

const locales = ['ar', 'fr', 'en'];

test('a retired path covers its sub-pages, an anchor only hides its menu link', () => {
  const r = retiredMatcher(['/live', '/fans#ultras']);
  assert.ok(r.path('/live') && r.path('/live/watch/abc'));
  assert.ok(!r.path('/livestream') && !r.path('/fans'));
  assert.ok(r.link('/live?x=1') && r.link('/live/shows/a') && r.link('/fans#ultras'));
  assert.ok(!r.link('/fans') && !r.link('/fans#community') && !r.link('https://example.com/live'));
});

test('the locale prefix is set apart from the path', () => {
  assert.deepEqual(splitLocale('/fr/live/x', locales), { locale: 'fr', path: '/live/x' });
  assert.deepEqual(splitLocale('/fr', locales), { locale: 'fr', path: '/' });
  assert.deepEqual(splitLocale('/live', locales), { path: '/live' });
  assert.deepEqual(splitLocale('/', locales), { path: '/' });
});

test('menus lose retired links, and a level left empty goes with them', () => {
  const menu: MenuNode[] = [
    { key: 'news', href: '/news' },
    { key: 'fans', children: [{ key: 'gold', href: '/gold-membership' }, { key: 'live', href: '/live' }] },
    { key: 'swimming', children: [{ key: 'section', href: '/sections/swimming' }, { key: 'polo', href: '/coming-soon/water-polo' }] },
  ];
  const r = retiredMatcher(['/live', '/sections/swimming', '/coming-soon/water-polo']);
  assert.deepEqual(pruneMenu(menu, r.link), [
    { key: 'news', href: '/news' },
    { key: 'fans', children: [{ key: 'gold', href: '/gold-membership' }] },
  ]);
  assert.deepEqual(pruneMenu(menu, retiredMatcher([]).link), menu);
});
