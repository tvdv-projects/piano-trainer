// Ritme tikken: de metronoom telt een maat voor, daarna tik je op elke noot. De app vergelijkt je tikken met het ritme.
import { $ } from '../../ui/dom.js?v=35';
import { drawRhythm } from '../../ui/staff.js?v=35';
import { parseRhythm, layout, onsets, judge, randomBar } from '../../core/rhythm.js?v=35';
import { S, activity, oefenHit, soundOn } from './shared.js?v=35';
import { t } from '../../core/i18n.js?v=35';

const TEMPO = { values: 72, rests: 72, dots: 66, eighths: 60 };
const OK = '#1f8a4c', MISS = '#c8331f';
const R = { bar: '', items: [], running: false, t0: 0, taps: [], timers: [] };

const level = () => (S.override && S.override.level) || 'values';
const beatMs = () => 60000 / (TEMPO[level()] || 72);
const later = (fn, ms) => R.timers.push(setTimeout(fn, ms));
const draw = (o = {}) => drawRhythm($('rhSvg'), R.items, { counts: false, ...o });

/** Stopt een lopende maat (bij verlaten van het scherm). */
export function stopRhythm() { R.timers.forEach(clearTimeout); R.timers = []; R.running = false; $('rhTap').disabled = true; $('rhStart').disabled = false; }

/** Nieuwe maat klaarzetten. */
export function newBar() {
  stopRhythm();
  R.bar = randomBar(level());
  R.items = layout(parseRhythm(R.bar));
  draw();
  $('rhFb').textContent = ''; $('rhFb').style.color = '';
  $('rhStart').textContent = t('Start');
}

function start() {
  if (R.running) return;
  activity();
  S.ctx.sound.unlock();
  const beat = beatMs(), now = performance.now();
  R.running = true; R.taps = []; R.t0 = now + 4 * beat;
  $('rhStart').disabled = true; $('rhTap').disabled = false;
  $('rhFb').textContent = t('Tel mee: 1 2 3 4…'); $('rhFb').style.color = '';
  draw();
  for (let b = 0; b < 8; b++) later(() => S.ctx.sound.click(b % 4 === 0), b * beat);
  later(() => { $('rhFb').textContent = t('Nu!'); }, 4 * beat - 150);
  R.items.forEach((it, i) => later(() => draw({ current: i }), (4 + it.start) * beat));
  later(finish, 8 * beat + 250);
}

function tap(e) {
  e.preventDefault();
  if (!R.running) return;
  activity();
  R.taps.push(performance.now() - R.t0);
  const b = $('rhTap'); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 90);
}

function finish() {
  R.running = false; $('rhTap').disabled = true; $('rhStart').disabled = false;
  const beat = beatMs(), tol = Math.max(110, beat * 0.22);
  const starts = onsets(R.items);
  const taps = R.taps.filter(t => t > -beat / 2 && t < 4 * beat);
  const res = judge(starts.map(b => b * beat), taps, tol);
  // Kleur per noot: groen geraakt, rood gemist (rusten en overgebonden noten blijven zwart).
  const colors = R.items.map(() => null); let k = 0;
  R.items.forEach((it, i) => { if (starts.includes(it.start) && !it.rest && !(i > 0 && R.items[i - 1].tie)) colors[i] = res.hit[k++] ? OK : MISS; });
  draw({ colors, counts: true });
  const d = S.ctx.session.day();
  d.rhythmTotal = (d.rhythmTotal || 0) + 1;
  if (res.ok) {
    d.rhythmCorrect = (d.rhythmCorrect || 0) + 1;
    $('rhFb').textContent = t('Precies op tijd!'); $('rhFb').style.color = 'var(--ok)';
    if (soundOn()) S.ctx.sound.right(35);
    oefenHit(1);
    later(newBar, 1400);
  } else {
    const n = res.hit.filter(Boolean).length;
    $('rhFb').textContent = t('{n} van {m} op tijd', { n, m: starts.length }) + (res.extra ? ', ' + t(res.extra > 1 ? '{n} tikken te veel' : '{n} tik te veel', { n: res.extra }) : '') + '. ' + t('Tel mee en probeer nog eens.');
    $('rhFb').style.color = 'var(--bad)';
    $('rhStart').textContent = t('Nog eens');
  }
  S.ctx.session.persist();
}

export function setupRhythm() {
  $('rhStart').onclick = start;
  $('rhTap').addEventListener('pointerdown', tap);
  $('rhTap').disabled = true;
  document.addEventListener('keydown', e => { if (e.code === 'Space' && !$('pRhythm').hidden && R.running) tap(e); });
}
