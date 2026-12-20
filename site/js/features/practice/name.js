// Benoemen: welke noot staat er? Antwoorden met letterknoppen of op het schermklavier.
import { $, nameButtons, onButton } from '../../ui/dom.js?v=29';
import { drawStaff, NOTE_COLORS } from '../../ui/staff.js?v=29';
import { renderPiano, pianoSpan } from '../../ui/keyboard.js?v=29';
import { rand } from '../../core/util.js?v=29';
import { NAMES } from '../../core/note.js?v=29';
import { runningAvg } from '../../core/stats.js?v=29';
import { S, settings, soundOn, activity, pickRange, oefenHit } from './shared.js?v=29';

/** Huidige noot (null = nog geen). */
export const N = { note: null };
let nShownAt = 0, lock = false, nRange = [28, 32];
const CHEERS = ['Super!', 'Goed zo!', 'Top!', 'Knap!', 'Yes!'];
const pianoMode = () => (S.override && S.override.piano) || settings().nameInput === 'piano';
export function buildKeys() {
  const n = settings().kid ? 5 : 7; // kinderstand: alleen C tot G
  $('keys').innerHTML = nameButtons(NAMES.slice(0, n), settings().colorNotes ? NOTE_COLORS : null);
  $('keys').hidden = pianoMode();
  $('piano').hidden = !pianoMode();
  $('nText').classList.toggle('on', !pianoMode()); $('nText').setAttribute('aria-pressed', !pianoMode());
  $('nPiano').classList.toggle('on', pianoMode()); $('nPiano').setAttribute('aria-pressed', pianoMode());
}
// Klavier vanaf de C onder het notenbereik, minstens twee octaven (kinderstand: één), zodat je echt het juiste
// octaaf moet zoeken. Per sleutel vast, zodat het klavier niet verspringt.
// Smalle staande telefoon: minder toetsen (C tot en met E erboven), zodat elke toets breed genoeg is om te raken.
const narrow = () => window.matchMedia('(max-width: 600px) and (orientation: portrait)').matches;
const showPiano = (lo, hi) => renderPiano($('piano'), ...pianoSpan(lo, hi, settings().kid ? 1 : narrow() ? 10 / 7 : 2), settings().keyLabels || 'c');

export function nextName() {
  const [c, lo, hi] = pickRange();
  let v; do { v = rand(lo, hi); } while (v === N.note && hi > lo);
  N.note = v; lock = false; nRange = [lo, hi];
  $('fb').textContent = '';
  [...$('keys').children].forEach(b => b.classList.remove('right', 'wrong'));
  if (pianoMode()) showPiano(lo, hi);
  drawStaff($('nameSvg'), [v], c);
  nShownAt = performance.now();
}
function answer(i, key = null) {
  if (lock || N.note === null) return;
  lock = true; activity();
  const d = S.ctx.session.day(), ok = key === null ? N.note % 7 === i : key === N.note;
  d.total = (d.total || 0) + 1;
  if (ok) {
    oefenHit();
    d.correct = (d.correct || 0) + 1;
    const ms = performance.now() - nShownAt;
    d.avgMs = runningAvg(d.avgMs, ms, d.correct);
  }
  if (soundOn()) ok ? S.ctx.sound.right(N.note) : S.ctx.sound.wrong();
  const fb = $('fb'), name = NAMES[N.note % 7];
  if (key === null) {
    const btns = $('keys').children;
    if (btns[i]) btns[i].classList.add(ok ? 'right' : 'wrong');
    if (!ok && btns[N.note % 7]) btns[N.note % 7].classList.add('right');
  } else {
    $('piano').querySelector(`[data-k="${key}"]`)?.classList.add(ok ? 'right' : 'wrong');
    if (!ok) $('piano').querySelector(`[data-k="${N.note}"]`)?.classList.add('right');
  }
  fb.style.color = ok ? 'var(--ok)' : 'var(--bad)';
  const wrongOctave = key !== null && !ok && key % 7 === N.note % 7;
  fb.textContent = ok ? (settings().kid ? CHEERS[rand(0, CHEERS.length - 1)] + ' Het is een ' + name : 'Goed, ' + name)
    : wrongOctave ? 'Goede naam, verkeerd octaaf: zie de groene toets' : 'Dat is een ' + name;
  $('nameInfo').textContent = `Vandaag ${d.correct || 0} van ${d.total} goed`;
  S.ctx.session.persist();
  setTimeout(nextName, ok ? 600 : 1500);
}


export function setupName() {
  onButton($('keys'), b => answer(+b.dataset.i));
  onButton($('piano'), b => answer(null, +b.dataset.k));
  const setInput = m => { S.ctx.session.set('nameInput', m); buildKeys(); if (m === 'piano' && N.note !== null) showPiano(...nRange); };
  $('nText').onclick = () => setInput('text');
  $('nPiano').onclick = () => setInput('piano');
}
