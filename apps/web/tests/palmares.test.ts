// Honours museum data (lib/palmares.ts): counts come from the club's one list of seasons, the
// league count the entrance shows is 22, and every image the museum uses exists
// (run: npm run test:unit)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { TROPHIES_INTERNATIONAL, TROPHIES_NATIONAL } from '../src/lib/club-info';
import { BOTOLA, CLOSING_PHOTO, GALLERIES, HONOURS, INTERNATIONAL, NATIONAL, seasonYear, span, totalTitles } from '../src/lib/palmares';

test('the Botola count is 22, from 1948 to 2022', () => {
  assert.equal(BOTOLA.count, 22);
  assert.deepEqual(span(BOTOLA), { first: 1948, last: 2022 });
});

test('every count is the number of seasons in lib/club-info.ts', () => {
  const source = [...TROPHIES_NATIONAL, ...TROPHIES_INTERNATIONAL];
  assert.equal(HONOURS.length, source.length);
  for (const h of HONOURS) assert.equal(h.count, source.find((t) => t.id === h.id)!.years.length, h.id);
  assert.equal(totalTitles(NATIONAL) + totalTitles(INTERNATIONAL), source.reduce((n, t) => n + t.years.length, 0));
});

test('every trophy hangs in a gallery, ids are unique', () => {
  assert.equal(new Set(HONOURS.map((h) => h.id)).size, HONOURS.length);
  for (const h of HONOURS) assert.ok(GALLERIES.includes(h.gallery), h.id);
});

test('seasons read as the year they were won', () => {
  assert.equal(seasonYear('1947-48'), 1948);
  assert.equal(seasonYear('1999-00'), 2000);
  assert.equal(seasonYear('1992'), 1992);
});

test('every museum image is in public/', () => {
  const files = [CLOSING_PHOTO, ...HONOURS.flatMap((h) => [h.photo, h.pennant])].filter(Boolean).map((i) => i!.src);
  for (const src of files) assert.ok(fs.existsSync(path.join('public', src)), src);
});
