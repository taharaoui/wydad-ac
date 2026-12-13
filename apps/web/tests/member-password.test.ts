import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generatePassword, passwordProblem } from '../src/lib/editorial/password';

test('short, single-kind or guessable passwords are refused', () => {
  for (const p of ['GJW9', 'anazamel', 'aaaaaaaaaaaa', 'password1234', 'abcdefghijkl', '1234567890123']) {
    assert.ok(passwordProblem(p, 'someone@example.org'), p);
  }
  assert.ok(passwordProblem('Hamza.raoui97!', 'hamza.raoui97@gmail.com'), 'contains the e-mail name');
});

test('a long mixed password is accepted', () => {
  assert.equal(passwordProblem('Wydad-1937-Casa!', 'someone@example.org'), null);
});

test('generated passwords pass the rules and differ', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 200; i++) {
    const p = generatePassword();
    assert.equal(p.length, 14);
    assert.equal(passwordProblem(p, 'someone@example.org'), null, p);
    seen.add(p);
  }
  assert.equal(seen.size, 200);
});
