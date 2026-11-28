import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { STORE, directionsUrl, mapEmbedUrl, sharedHours, telHref } from '../src/lib/store';
import { STORE_INSTAGRAM_SNAPSHOT } from '../src/lib/store-instagram';

test('the two Wydad Store shops, exactly as the club gives them', () => {
  assert.deepEqual(
    STORE.locations.map((l) => [l.name, l.address.join(', '), `${l.hours.opens}-${l.hours.closes}`, l.phone, l.mapsUrl, l.lat, l.lng]),
    [
      ['Wydad Store Benjelloun', 'Complexe Sportif Hadj Mohamed Benjelloun, Casablanca', '10:00-20:00', '+212 7 00 19 37 20', 'https://maps.app.goo.gl/4v2hSiA8Y1hUsfV6A', 33.5584969, -7.648482],
      ['Wydad Store Maârif', 'Rue Oumayma Sayah, Casablanca 20100', '10:00-20:00', '+212 5 22 95 14 86', 'https://maps.app.goo.gl/CArgyxiaebXEWMCK9', 33.588156, -7.638935],
    ],
  );
  assert.equal(STORE.instagram.url, 'https://www.instagram.com/wydadofficialstore/');
  assert.deepEqual(sharedHours(), { opens: '10:00', closes: '20:00' });
  assert.equal(sharedHours([{ hours: { opens: '10:00', closes: '20:00' } }, { hours: { opens: '09:00', closes: '20:00' } }]), null);
});

test('the store logo is the club’s file, in public/store', () => {
  assert.ok(fs.existsSync(path.join('public', STORE.logo.src)), STORE.logo.src);
  assert.ok(fs.existsSync(path.join('public/store/wydad-store-logo.png')));
  assert.equal(STORE.logo.width, STORE.logo.height);
});

test('shop-front photos are files in public/', () => {
  const photos = STORE.locations.flatMap((l) => (l.photo ? [l.photo] : []));
  assert.ok(photos.length > 0);
  for (const photo of photos) assert.ok(fs.existsSync(path.join('public', photo.src)), photo.src);
});

test('call, directions and map links need no API key', () => {
  assert.equal(telHref('+212 7 00 19 37 20'), 'tel:+212700193720');
  assert.equal(telHref('+212 5 22 95 14 86'), 'tel:+212522951486');
  assert.equal(directionsUrl({ lat: 33.588156, lng: -7.638935 }), 'https://www.google.com/maps/dir/?api=1&destination=33.588156,-7.638935');
  const map = new URL(mapEmbedUrl({ lat: 33.5584969, lng: -7.648482 }));
  assert.equal(map.origin, 'https://www.openstreetmap.org');
  assert.equal(map.searchParams.get('marker'), '33.5584969,-7.648482');
  const [w, s, e, n] = map.searchParams.get('bbox')!.split(',').map(Number);
  assert.ok(w < -7.648482 && e > -7.648482 && s < 33.5584969 && n > 33.5584969);
  assert.ok(!/key=/i.test(map.href));
});

test('Instagram fallback: the store account, its images on disk, no dated offer', () => {
  const { profile, posts } = STORE_INSTAGRAM_SNAPSHOT;
  assert.equal(profile.username, STORE.instagram.handle);
  assert.equal(profile.verified, false);
  for (const src of [profile.avatar, ...posts.map((p) => p.image)]) assert.ok(fs.existsSync(path.join('public', src)), src);
  assert.ok(posts.every((p) => !/%|friday|promo|soldes/i.test(p.caption)));
});
