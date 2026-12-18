import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quotaPolicy } from '../src/lib/goal-api';

// Goal API allows 1,000 requests a day for the whole site: only four kinds of request may go out
const WYDAD = 'cmr7becmb0ubgrx068u8wmv4q';
const BOTOLA = 'cmr77dw7800g9rx06v6a4zya0';

test("Wydad's season fixtures and the Botola table are refreshed every 10 minutes", () => {
  assert.equal(quotaPolicy(`/teams/${WYDAD}/fixtures?from=2026-07-01&to=2027-06-30&limit=100&offset=0`), 600);
  assert.equal(quotaPolicy(`/leagues/${BOTOLA}/standings`), 600);
});

test("a fixture's details and lineups may be read for a match centre; the league is kept a day", () => {
  assert.equal(quotaPolicy('/fixtures/cmvgff319ojujnv07n48jhibs'), 600);
  assert.equal(quotaPolicy('/fixtures/cmvgff319ojujnv07n48jhibs/lineups'), 600);
  assert.equal(quotaPolicy(`/leagues/${BOTOLA}`), 86400);
});

test('nothing else is requested', () => {
  for (const path of [
    `/teams/${WYDAD}/fixtures?limit=100&offset=0`,
    '/teams/cmr7djfq91kufrx06cbhe6u2r/fixtures?from=2026-07-01&to=2027-06-30&limit=100&offset=0',
    '/fixtures/cmvgff319ojujnv07n48jhibs/statistics',
    '/fixtures/cmvgff319ojujnv07n48jhibs/videos',
    '/fixtures/mt_468151508',
    '/leagues/other/standings',
    `/teams/${WYDAD}/players`,
  ]) {
    assert.equal(quotaPolicy(path), null, path);
  }
});
