// Benoemen: welke noot staat er? Antwoorden met letterknoppen of op het schermklavier.
import { $, nameButtons, onButton } from '../../ui/dom.js?v=31';
import { drawStaff, NOTE_COLORS } from '../../ui/staff.js?v=31';
import { renderPiano, pianoSpan } from '../../ui/keyboard.js?v=31';
import { rand } from '../../core/util.js?v=31';
import { NAMES, SIGN, tok, idxToMidi } from '../../core/note.js?v=31';
import { runningAvg } from '../../core/stats.js?v=31';
import { S, settings, soundOn, activity, pickRange, oefenHit } from './shared.js?v=31';

/** Huidige noot (null = nog geen). tok = noot met teken, midi = de toets die goed is, name = naam met teken. */
export const N = { note: null, tok: null, midi: null, name: '' };
// Oefening bij Deel 3: losse kruizen/mollen (acc) of een voortekening (keySig: lijst van mogelijke voortekeningen).
const accMode = () => !!(S.override && (S.override.acc || S.override.keySig));
const SHARPABLE = [0, 1, 3, 4, 5], FLATTABLE = [1, 2, 4, 5, 6];
function dress(v) {
  const o = S.override, l = v % 7;
  if (o && o.acc) {
    const opts = [''];
    if (SHARPABLE.includes(l)) opts.push('#');
    if (FLATTABLE.includes(l)) opts.push('b');
    const sg = opts.length > 1 ? opts[rand(1, opts.length - 1)] : '';
    const t = rand(0, 3) === 0 || !sg ? v : v + sg; // meestal met teken
    const { alt, sign } = tok(t);
    return { tok: t, midi: idxToMidi(v) + alt, name: NAMES[l] + (sign ? SIGN[sign] : ''), key: [] };
  }
  if (o && o.keySig) {
    const key = o.keySig[rand(0, o.keySig.length - 1)];
    const hit = key.map(tok).find(k => k.idx % 7 === l);
    const alt = hit ? hit.alt : 0;
    return { tok: hit ? v + hit.sign : v, staff: v, midi: idxToMidi(v) + alt, name: NAMES[l] + (hit ? SIGN[hit.sign] : ''), key };
  }
  return { tok: v, midi: idxToMidi(v), name: NAMES[l], key: [] };
}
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
const showPiano = (lo, hi) => renderPiano($('piano'), ...pianoSpan(lo, hi + (accMode() ? 1 : 0), settings().kid ? 1 : narrow() ? 10 / 7 : 2), settings().keyLabels || 'c', accMode());

export function nextName() {
  const [c, lo, hi] = pickRange();
  let v; do { v = rand(lo, hi); } while (v === N.note && hi > lo);
  const d = dress(v);
  N.note = v; N.tok = d.tok; N.midi = d.midi; N.name = d.name; lock = false; nRange = [lo, hi];
  $('fb').textContent = '';
  [...$('keys').children].forEach(b => b.classList.remove('right', 'wrong'));
  if (pianoMode()) showPiano(lo, hi);
  drawStaff($('nameSvg'), [d.staff ?? d.tok], c, { key: d.key });
  $('nameSvg').dataset.midi = d.midi; // voor de rooktest
  nShownAt = performance.now();
}
// i = letterknop, key = witte toets (diatonisch), midi = zwarte toets.
const btnFor = midi => $('piano').querySelector(`[data-m="${midi}"]`) || [...$('piano').querySelectorAll('[data-k]')].find(b => idxToMidi(+b.dataset.k) === midi);
function answer(i, key = null, midi = null) {
  if (lock || N.note === null) return;
  lock = true; activity();
  const pressed = midi ?? (key === null ? null : idxToMidi(key));
  const d = S.ctx.session.day(), ok = pressed === null ? N.note % 7 === i : pressed === N.midi;
  d.total = (d.total || 0) + 1;
  if (ok) {
    oefenHit();
    d.correct = (d.correct || 0) + 1;
    const ms = performance.now() - nShownAt;
    d.avgMs = runningAvg(d.avgMs, ms, d.correct);
  }
  if (soundOn()) ok ? S.ctx.sound.right(N.tok) : S.ctx.sound.wrong();
  const fb = $('fb'), name = N.name;
  if (pressed === null) {
    const btns = $('keys').children;
    if (btns[i]) btns[i].classList.add(ok ? 'right' : 'wrong');
    if (!ok && btns[N.note % 7]) btns[N.note % 7].classList.add('right');
  } else {
    btnFor(pressed)?.classList.add(ok ? 'right' : 'wrong');
    if (!ok) btnFor(N.midi)?.classList.add('right');
  }
  fb.style.color = ok ? 'var(--ok)' : 'var(--bad)';
  const wrongOctave = pressed !== null && !ok && (pressed - N.midi) % 12 === 0;
  fb.textContent = ok ? (settings().kid ? CHEERS[rand(0, CHEERS.length - 1)] + ' Het is een ' + name : 'Goed, ' + name)
    : wrongOctave ? 'Goede naam, verkeerd octaaf: zie de groene toets' : 'Dat is een ' + name;
  $('nameInfo').textContent = `Vandaag ${d.correct || 0} van ${d.total} goed`;
  S.ctx.session.persist();
  setTimeout(nextName, ok ? 600 : 1500);
}


export function setupName() {
  onButton($('keys'), b => answer(+b.dataset.i));
  onButton($('piano'), b => b.dataset.m ? answer(null, null, +b.dataset.m) : answer(null, +b.dataset.k));
  const setInput = m => { S.ctx.session.set('nameInput', m); buildKeys(); if (m === 'piano' && N.note !== null) showPiano(...nRange); };
  $('nText').onclick = () => setInput('text');
  $('nPiano').onclick = () => setInput('piano');
}
