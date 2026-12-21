// Benoemen: welke noot staat er? Antwoorden met letterknoppen of op het schermklavier.
import { $, nameButtons, onButton } from '../../ui/dom.js?v=35';
import { drawStaff, NOTE_COLORS } from '../../ui/staff.js?v=35';
import { renderPiano, pianoSpan } from '../../ui/keyboard.js?v=35';
import { rand } from '../../core/util.js?v=35';
import { NAMES, NAMES12, SIGN, tok, tokMidi, tokName, idxToMidi } from '../../core/note.js?v=35';
import { readKey, parseKey, pickWeighted, anchorHint } from '../../core/notestats.js?v=35';
import { runningAvg } from '../../core/stats.js?v=35';
import { S, settings, soundOn, activity, pickRange, oefenHit, track } from './shared.js?v=35';
import { t } from '../../core/i18n.js?v=35';

/** Huidige noot (null = nog geen). tok = noot met teken, midi = de toets die goed is, name = naam met teken. */
export const N = { note: null, tok: null, midi: null, name: '', clef: 't' };
// Oefening bij Deel 3: losse kruizen/mollen (acc) of een voortekening (keySig: lijst van mogelijke voortekeningen).
// Oefening ‘Lastige noten’: weak = lijst met sleutels uit de statistiek.
const accMode = () => !!(S.override && (S.override.acc || S.override.keySig || S.override.weak));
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

// Vaste klavierbreedte per sleutel in de oefening ‘Lastige noten’, zodat het klavier niet verspringt.
const WEAK_SPAN = { t: [28, 38], b: [18, 28] };
function pick() {
  const o = S.override, stats = S.ctx.session.stats;
  if (o && o.weak && o.weak.length) {
    let keys = o.weak.filter(k => k !== readKey(N.clef, N.tok));
    if (!keys.length) keys = o.weak;
    const { clef, t } = parseKey(keys[pickWeighted(keys.map(k => [k]), stats)]);
    const [lo, hi] = WEAK_SPAN[clef];
    const v = tok(t).idx;
    return { c: clef, lo: Math.min(lo, v), hi: Math.max(hi, v), v, d: { tok: t, midi: tokMidi(t), name: tokName(t), key: [] } };
  }
  const [c, lo, hi] = pickRange();
  // Lastige noten vaker (samen hooguit 40%), de vorige noot niet meteen nog eens.
  const cand = [];
  for (let x = lo; x <= hi; x++) if (x !== N.note || hi === lo) cand.push(x);
  const v = cand[pickWeighted(cand.map(x => [readKey(c, x), readKey(c, x + '#'), readKey(c, x + 'b')]), stats)];
  return { c, lo, hi, v, d: dress(v) };
}

export function nextName() {
  const { c, lo, hi, v, d } = pick();
  N.note = v; N.tok = d.tok; N.midi = d.midi; N.name = d.name; N.clef = c; lock = false; nRange = [lo, hi];
  $('fb').textContent = ''; $('fbHint').textContent = '';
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
  const ms = performance.now() - nShownAt;
  d.total = (d.total || 0) + 1;
  if (ok) {
    oefenHit();
    d.correct = (d.correct || 0) + 1;
    d.avgMs = runningAvg(d.avgMs, ms, d.correct);
  }
  // Statistiek per noot; bij een fout ook waarvoor je hem aanzag (lettername of toets).
  const as = ok ? null : pressed === null ? NAMES[i] : NAMES12[((pressed % 12) + 12) % 12].replace('#', '♯');
  track(readKey(N.clef, N.tok), { ok, ms, as });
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
  fb.textContent = ok ? (settings().kid ? t(CHEERS[rand(0, CHEERS.length - 1)]) + ' ' + t('Het is een {x}', { x: name }) : t('Goed, {x}', { x: name }))
    : wrongOctave ? t('Goede naam, verkeerd octaaf: zie de groene toets') : t('Dat is een {x}', { x: name });
  // Hint vanaf de dichtstbijzijnde ankernoot (niet in de kinderstand).
  $('fbHint').textContent = !ok && !wrongOctave && !settings().kid ? anchorHint(N.clef, N.tok) : '';
  $('nameInfo').textContent = t('Vandaag {n} van {m} goed', { n: d.correct || 0, m: d.total });
  S.ctx.session.persist();
  setTimeout(nextName, ok ? 600 : $('fbHint').textContent ? 2300 : 1500);
}


export function setupName() {
  onButton($('keys'), b => answer(+b.dataset.i));
  onButton($('piano'), b => b.dataset.m ? answer(null, null, +b.dataset.m) : answer(null, +b.dataset.k));
  const setInput = m => { S.ctx.session.set('nameInput', m); buildKeys(); if (m === 'piano' && N.note !== null) showPiano(...nRange); };
  $('nText').onclick = () => setInput('text');
  $('nPiano').onclick = () => setInput('piano');
}
