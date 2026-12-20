// Unit tests voor de pure modules. Draaien: npm test (of node --test tests/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayKey, lastDays, fmt, secs } from '../site/js/core/util.js';
import { idxToMidi, freqOf, letterOf, midiName, randomLine, tok, tokMidi, tokName, keyOf } from '../site/js/core/note.js';
import { minutes, streak, weekSummary, runningAvg, practicedDays } from '../site/js/core/stats.js';
import { exportText, importText } from '../site/js/core/backup.js';
import { pathContext, lessonToPractice, pathProgress, markLesson, markPracticed } from '../site/js/core/progress.js';
import { rangesFor, KID_RANGE, PHASES } from '../site/js/core/ranges.js';
import { SONGS } from '../site/js/core/songs.js';
import { PRACTICE } from '../site/js/core/practice.js';
import { LESSONS } from '../site/js/core/lessons.js';
import { PATH } from '../site/js/core/path.js';
import { emptyProfile } from '../site/js/state/migrations.js';

test('notenmodel: middelste C', () => {
  assert.equal(idxToMidi(28), 60);
  assert.equal(Math.round(freqOf(33)), 440);
  assert.equal(letterOf(60), 0);
  assert.equal(letterOf(61), null);
  assert.equal(midiName(69), 'A4');
});

test('notenmodel: kruizen, mollen en herstellingstekens', () => {
  assert.deepEqual(tok(31), { idx: 31, alt: 0, sign: '' });
  assert.equal(tokMidi('31#'), 66);           // F♯4
  assert.equal(tokMidi('32b'), 66);           // G♭4 = dezelfde toets
  assert.equal(tokMidi('31n'), 65);
  assert.equal(tokName('34b'), 'B♭');
  assert.equal(tokName('31n'), 'F');
  assert.equal(Math.round(freqOf('33#')), 466);
  assert.deepEqual(keyOf('31#'), { b: 31 });  // zwarte toets na de F
  assert.deepEqual(keyOf('34b'), { b: 33 });  // zwarte toets na de A
  assert.deepEqual(keyOf('30#'), { w: 31 });  // E♯ = F
  assert.deepEqual(keyOf('35b'), { w: 34 });  // C♭ = B
  assert.throws(() => tok('31x'));
});

test('lessen: alle noten zijn geldig', () => {
  const all = sc => [sc.staff?.notes, sc.staff?.key, sc.staff2?.notes, sc.keys?.hl, sc.seq, sc.play].flat().filter(x => x !== undefined);
  LESSONS.forEach(l => l.scenes.forEach(sc => all(sc).forEach(t => assert.doesNotThrow(() => tok(t), `les ${l.id}: ${t}`))));
});

test('willekeurige regel blijft binnen bereik', () => {
  for (let i = 0; i < 200; i++) randomLine(28, 32, 6).forEach(v => assert.ok(v >= 28 && v <= 32));
});

test('hulpjes voor tijd', () => {
  assert.equal(dayKey(new Date(2026, 0, 5)), '2026-01-05');
  assert.deepEqual(lastDays(3, new Date(2026, 2, 1)), ['2026-02-27', '2026-02-28', '2026-03-01']);
  assert.equal(fmt(305), '5:05');
  assert.equal(secs(1834), '1,8 s');
});

test('statistieken', () => {
  const now = new Date(2026, 11, 19);
  const days = { '2026-12-19': { rush: 300, name: 300 }, '2026-12-18': { play: 120, correct: 8, total: 10 }, '2026-12-16': { ear: 600 } };
  assert.equal(minutes(days['2026-12-19']), 10);
  assert.equal(minutes(undefined), 0);
  assert.equal(streak(days, now), 2);
  assert.equal(streak({ '2026-12-18': { rush: 60 } }, now), 1, 'vandaag nog niet geoefend: telt vanaf gisteren');
  const w = weekSummary(days, now);
  assert.equal(w.minutes, 22);
  assert.equal(w.accuracy, 80);
  assert.equal(w.earAccuracy, null);
  assert.equal(practicedDays(days), 3);
  assert.equal(runningAvg(1000, 2000, 2), 1500);
});

test('back-up: heen en terug, samenvoegen', () => {
  const a = emptyProfile();
  a.days['2026-12-01'] = { rush: 100, correct: 5, avgMs: 900 };
  a.lessons = [0, 1]; a.practiced = [0];
  const txt = exportText(a);
  assert.equal(JSON.parse(txt).schema, 2);
  const b = emptyProfile();
  b.days['2026-12-01'] = { rush: 200, correct: 2, avgMs: 500 };
  assert.equal(importText(b, txt), 1);
  assert.deepEqual(b.days['2026-12-01'], { rush: 200, correct: 5, avgMs: 900 });
  assert.deepEqual(b.lessons, [0, 1]);
  assert.deepEqual(b.practiced, [0]);
});

test('back-up: oud formaat (schema 1) wordt geaccepteerd', () => {
  const old = JSON.stringify({ app: 'piano-trainer', version: 1, settings: {}, days: { '2026-11-30': { play: 60 } }, lessons: [2] });
  const p = emptyProfile();
  assert.equal(importText(p, old), 1);
  assert.equal(p.days['2026-11-30'].play, 60);
  assert.deepEqual(p.lessons, [2]);
});

test('back-up: ongeldige invoer geeft een nette fout', () => {
  assert.throws(() => importText(emptyProfile(), 'onzin'), /geen geldige/);
  assert.throws(() => importText(emptyProfile(), '{"app":"iets"}'), /geen back-up/);
  assert.throws(() => importText(emptyProfile(), '{"app":"piano-trainer","schema":9,"profile":{"days":{}}}'), /nieuwere versie/);
});

test('leerpad', () => {
  const p = emptyProfile();
  assert.equal(pathContext(p).phase, 1);
  assert.equal(lessonToPractice(p), undefined);
  markLesson(p, 0);
  assert.equal(lessonToPractice(p), 0);
  assert.ok(markPracticed(p, 0));
  assert.ok(!markPracticed(p, 0), 'tweede keer niet opnieuw');
  assert.deepEqual(pathProgress(p), { total: PATH.length, seen: 1, done: 1 });
});

test('gegevens kloppen onderling', () => {
  assert.equal(rangesFor({ kid: true, phase: '3' }), KID_RANGE);
  assert.equal(rangesFor({ kid: false, phase: '3' }), PHASES['3']);
  SONGS.forEach(s => assert.equal(s.notes.length, s.dur.length, s.id + ': noten en duren even lang'));
  PATH.forEach(st => assert.ok(LESSONS.some(l => l.id === st.id), 'les ' + st.id + ' bestaat'));
  Object.keys(PRACTICE).forEach(id => assert.ok(PATH.some(st => st.id === +id), 'oefening ' + id + ' hoort bij een les'));
});
