// Gehoor: de app speelt een noot (na de C als referentie), jij zegt welke het is.
import { $, nameButtons, onButton } from '../../ui/dom.js?v=35';
import { drawStaff, NOTE_COLORS } from '../../ui/staff.js?v=35';
import { rand } from '../../core/util.js?v=35';
import { NAMES } from '../../core/note.js?v=35';
import { S, settings, soundOn, activity, pickRange, track } from './shared.js?v=35';
import { earKey } from '../../core/notestats.js?v=35';
import { t } from '../../core/i18n.js?v=35';

let eShownAt = 0;

/** Huidige noot (null = nog niet gestart). */
export const E = { note: null };

/** Lege balk met een vraagteken op de plek van de noot (geen leeg wit vlak). */
export function emptyStaff(clef = 't') {
  drawStaff($('earSvg'), [], clef);
  $('earSvg').insertAdjacentHTML('beforeend', '<text class="ear-q" x="173" y="92" text-anchor="middle">?</text>');
}
let eClef = 't', eLock = true, eLo = 28;
export function buildEarKeys() {
  const n = settings().kid ? 5 : 7;
  $('earKeys').innerHTML = nameButtons(NAMES.slice(0, n), settings().colorNotes ? NOTE_COLORS : null);
}
function playEar() {
  if (E.note === null) return;
  activity();
  const ref = settings().earRef !== false, play = S.ctx.sound.play;
  const refNote = Math.floor(eLo / 7) * 7; // de C onder het bereik
  if (ref) { play(refNote, 0.6); setTimeout(() => play(E.note, 0.9), 850); }
  else play(E.note, 0.9);
}
function nextEar(autoplay = true) {
  const [c, lo, hi] = pickRange();
  let v; do { v = rand(lo, hi); } while (v === E.note && hi > lo);
  E.note = v; eClef = c; eLo = lo; eLock = false;
  $('earFb').textContent = '';
  [...$('earKeys').children].forEach(b => b.classList.remove('right', 'wrong'));
  emptyStaff(c);
  $('earPlay').textContent = t('Nog eens horen');
  if (autoplay) playEar();
  eShownAt = performance.now();
}
function answerEar(i) {
  if (eLock || E.note === null) return;
  eLock = true; activity();
  const d = S.ctx.session.day(), ok = E.note % 7 === i, name = NAMES[E.note % 7];
  d.earTotal = (d.earTotal || 0) + 1;
  track(earKey(E.note), { ok, ms: performance.now() - eShownAt, as: ok ? null : NAMES[i] });
  if (ok) d.earCorrect = (d.earCorrect || 0) + 1;
  const btns = $('earKeys').children;
  btns[i]?.classList.add(ok ? 'right' : 'wrong');
  if (!ok) btns[E.note % 7]?.classList.add('right');
  $('earFb').style.color = ok ? 'var(--ok)' : 'var(--bad)';
  $('earFb').textContent = t(ok ? 'Goed, het was een {x}' : 'Het was een {x}', { x: name });
  drawStaff($('earSvg'), [E.note], eClef, { labels: true, done: ok ? 0 : -1 });
  $('earInfo').textContent = t('Vandaag {n} van {m} goed', { n: d.earCorrect || 0, m: d.earTotal });
  S.ctx.session.persist();
  if (ok) setTimeout(() => nextEar(), 1400);
  else { if (soundOn()) S.ctx.sound.wrong(); setTimeout(() => S.ctx.sound.play(E.note, 0.9), 500); setTimeout(() => nextEar(), 2600); }
}


export function setupEar() {
  $('earPlay').onclick = () => (E.note === null ? nextEar() : playEar());
  onButton($('earKeys'), b => answerEar(+b.dataset.i));
}
