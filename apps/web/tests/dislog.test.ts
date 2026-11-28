import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DISLOG_LEAGUE, DISLOG_LOGO, isDislog } from '../src/lib/basketball';

test('DISLOG Basketball League games get the league logo, other competitions do not', () => {
  assert.ok(isDislog(DISLOG_LEAGUE));
  // A CMS row: the competition's slug becomes its id (lib/cms/club.ts)
  assert.ok(isDislog({ id: 'dislog-basketball-league' }));
  assert.ok(!isDislog({ id: 'comp_30610' }));
});

test('the logo file is in public/ and scales (viewBox)', () => {
  const svg = fs.readFileSync(path.join('public', DISLOG_LOGO.src), 'utf8');
  assert.match(svg, new RegExp(`viewBox="0 0 ${DISLOG_LOGO.width} ${DISLOG_LOGO.height}"`));
});
