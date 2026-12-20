// Tests voor het ritme (core/rhythm.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRhythm, layout, totalBeats, countLabel, onsets, judge, randomBar } from '../site/js/core/rhythm.js';
import { LESSONS } from '../site/js/core/lessons.js';

test('waardes, puntjes, rusten en boogjes', () => {
  const it = parseRhythm('w h. q e er h~ h');
  assert.deepEqual(it.map(x => x.d), [4, 3, 1, 0.5, 0.5, 2, 2]);
  assert.equal(it[4].rest, true); assert.equal(it[4].idx, null);
  assert.equal(it[5].tie, true);
  assert.throws(() => parseRhythm('x'), /Onbekend/);
});

test('maatstrepen en tellen', () => {
  const l = layout(parseRhythm('q q h | e e q h'), 4);
  assert.deepEqual(l.map(x => x.barAfter), [false, false, true, false, false, false, true]);
  assert.deepEqual(l.map(x => countLabel(x.start)), ['1', '2', '3', '1', 'en', '2', '3']);
  assert.equal(totalBeats(l), 8);
});

test('aanslagen: geen rusten, geen overgebonden noot', () => {
  assert.deepEqual(onsets(parseRhythm('q qr h~ | h h')), [0, 2, 6]);
});

test('beoordelen van tikken', () => {
  assert.equal(judge([0, 1000, 2000], [20, 990, 2050], 120).ok, true);
  const r = judge([0, 1000], [0, 500, 1000], 120);
  assert.equal(r.ok, false); assert.equal(r.extra, 1);
  assert.deepEqual(judge([0, 1000], [0], 120).hit, [true, false]);
});

test('willekeurige maten kloppen altijd', () => {
  for (const level of ['values', 'rests', 'dots', 'eighths']) for (let i = 0; i < 300; i++) {
    const items = parseRhythm(randomBar(level));
    assert.equal(totalBeats(items), 4, level);
    assert.ok(items.some(x => !x.rest), 'niet alleen rusten');
  }
});

test('alle ritmes in de lessen zijn geldig en vullen hele maten', () => {
  for (const l of LESSONS) for (const sc of l.scenes) if (sc.rhythm) {
    const per = (sc.rhythm.time || [4, 4])[0];
    const items = parseRhythm(sc.rhythm.r, sc.rhythm);
    assert.equal(totalBeats(items) % per, 0, `les ${l.id}: "${sc.rhythm.r}"`);
  }
});
