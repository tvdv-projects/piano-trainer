// Unit tests voor de statistiek per noot (core/notestats.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { record, judge, weakest, pickWeighted, weakGroup, anchorHint, keyLabel, topConfusion, MAX_SHARE, MIN_SEEN } from '../site/js/core/notestats.js';
import { normalizeProfile } from '../site/js/state/migrations.js';
import { exportText, importText } from '../site/js/core/backup.js';

const fill = (stats, key, oks, ms = 1500) => oks.forEach(ok => record(stats, key, { ok, ms, as: ok ? null : 'C' }));

test('notestats: vastleggen en beoordelen', () => {
  const s = {};
  fill(s, 't:30', [1, 1, 1]);
  assert.equal(judge(s['t:30']).level, 'nieuw');            // nog geen 5 keer gezien
  fill(s, 't:30', [1, 1, 1, 1, 1, 1, 1]);
  assert.equal(judge(s['t:30']).level, 'sterk');
  assert.equal(s['t:30'].recent.length, 10);                 // alleen de laatste 10
  fill(s, 't:33', [0, 0, 1, 0, 1, 1]);
  assert.equal(judge(s['t:33']).level, 'lastig');
  assert.equal(topConfusion(s['t:33']), 'C');
  fill(s, 't:34', [1, 1, 1, 1, 1, 1, 1, 0]);
  assert.equal(judge(s['t:34']).level, 'wankel');
  // Microfoonfout telt half.
  const m = {}; for (let i = 0; i < 6; i++) record(m, 't:31', { ok: i % 2 === 0, w: 0.5 });
  assert.equal(judge(m['t:31']).level, 'wankel');
});

test('notestats: traag maar goed is wankel', () => {
  const s = {};
  ['t:28', 't:29', 't:30', 't:31'].forEach(k => fill(s, k, [1, 1, 1, 1, 1, 1], 1500));
  fill(s, 't:32', [1, 1, 1, 1, 1, 1], 6000);
  assert.equal(weakest(s)[0].key, 't:32');
  assert.equal(weakest(s).length, 1);
});

test('notestats: lastige noten samen hooguit 40% van de beurten', () => {
  const s = {};
  for (let x = 28; x <= 35; x++) fill(s, 't:' + x, [1, 1, 1, 1, 1, 1]);
  fill(s, 't:33', [0, 0, 0, 0, 0, 0]); fill(s, 't:34', [0, 0, 0, 0, 0, 0]);
  const keys = []; for (let x = 28; x <= 35; x++) keys.push(['t:' + x]);
  let weak = 0; const N = 1000;
  for (let i = 0; i < N; i++) { const k = pickWeighted(keys, s, () => (i + 0.5) / N); if (k === 5 || k === 6) weak++; }
  assert.ok(Math.abs(weak / N - MAX_SHARE) < 0.02, 'aandeel ' + weak / N);
  // Zonder lastige noten: gelijk verdeeld.
  const even = {}; for (let x = 28; x <= 35; x++) fill(even, 't:' + x, [1, 1, 1, 1, 1, 1]);
  const cnt = Array(8).fill(0); for (let i = 0; i < 800; i++) cnt[pickWeighted(keys, even, () => (i + 0.5) / 800)]++;
  assert.deepEqual(cnt, Array(8).fill(100));
});

test('notestats: opfrisser per onderwerp', () => {
  const s = {};
  fill(s, 'b:18', [0, 0, 1, 0, 1, 0]); fill(s, 'b:20', [0, 1, 0, 1, 0, 0]); fill(s, 'b:22', [1, 0, 0, 1, 0, 1]);
  assert.equal(weakGroup(s).lesson, 4);
  const t = {}; fill(t, 't:40', [0, 0, 0, 0, 0, 1]); fill(t, 't:41', [0, 0, 1, 0, 0, 1]); fill(t, 't:26', [0, 1, 0, 0, 1, 0]);
  assert.equal(weakGroup(t).name, 'Hulplijnen');
  assert.equal(weakGroup({}), null);
});

test('notestats: hint vanaf de ankernoot en namen', () => {
  assert.equal(anchorHint('t', 33), 'Één stap boven de G (tweede lijn)');
  assert.equal(anchorHint('t', 30), 'Twee stappen boven de middelste C');
  assert.equal(anchorHint('t', 28), 'Dit is een ankernoot: de middelste C');
  assert.equal(anchorHint('b', 23), 'Één stap onder de F (tussen de puntjes)');
  assert.equal(anchorHint('t', '31#'), 'Één stap onder de G (tweede lijn)');
  assert.equal(keyLabel('b:19'), 'A (bas)');
  assert.equal(keyLabel('t:31#'), 'F♯');
  assert.equal(keyLabel('g:5'), 'A');
  assert.equal(MIN_SEEN, 5);
});

test('profiel krijgt lege noteStats, bestaande blijft', () => {
  assert.deepEqual(normalizeProfile({}).noteStats, {});
  assert.deepEqual(normalizeProfile({ noteStats: [] }).noteStats, {});
  assert.deepEqual(normalizeProfile({ noteStats: { 't:30': { seen: 1 } } }).noteStats, { 't:30': { seen: 1 } });
});

test('back-up neemt de statistiek per noot mee', () => {
  const a = normalizeProfile({}); fill(a.noteStats, 't:30', [1, 0, 1, 1, 1, 1, 1]);
  const b = normalizeProfile({}); fill(b.noteStats, 't:30', [1, 1]); fill(b.noteStats, 'b:19', [0, 0, 0]);
  importText(b, exportText(a));
  assert.equal(b.noteStats['t:30'].seen, 7);   // vaker gezien wint
  assert.equal(b.noteStats['b:19'].seen, 3);   // eigen noot blijft
});
