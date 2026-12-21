// Dagtraining: drie blokken van 5 minuten (Note Rush, Spelen, Benoemen) met een timer die vanzelf doorgaat.
import { $ } from '../../ui/dom.js?v=35';
import { fmt } from '../../core/util.js?v=35';
import { S, LABEL, settings } from './shared.js?v=35';
import { P, setPlayMode, startScope, toggleMic } from './play.js?v=35';
import { N, nextName } from './name.js?v=35';
import { newBar } from './rhythm.js?v=35';
import { t } from '../../core/i18n.js?v=35';

export const DUR = 300; // seconden per blok
const ORDER = ['rush', 'play', 'name'];
export const st = { block: 'rush', left: { rush: DUR, play: DUR, name: DUR } };
let timer = null;
// Voortgang van de dagtraining staat per dag in de opslag (trainRush, trainPlay, trainName in seconden),
// zodat hij een update, herladen of afsluiten van de app overleeft. Los van de oefenminuten (rush, play, name).
const SAVED = { rush: 'trainRush', play: 'trainPlay', name: 'trainName' };

/** Resterende tijd per blok uit de gegevens van vandaag halen (niet als de timer loopt). */
export function restoreTraining() {
  if (timer) return;
  const d = S.ctx.session.data.days[S.ctx.session.today] || {};
  ORDER.forEach(b => { st.left[b] = Math.max(0, DUR - (d[SAVED[b]] || 0)); });
  st.block = ORDER.find(b => st.left[b] > 0) || 'name';
}

export function showBlock(b) {
  const isPlay = b === 'rush' || b === 'play';
  $('pPlay').hidden = !isPlay;
  $('pName').hidden = b !== 'name';
  $('pEar').hidden = b !== 'ear';
  $('pRhythm').hidden = b !== 'rhythm';
  if (b === 'rhythm') newBar();
  if (b === 'name' && N.note === null) nextName();
  if (isPlay) {
    startScope();
    const want = b === 'rush' ? 'single' : P.songMode;
    if (P.playMode !== want || !P.line.length) setPlayMode(want);
  }
}
function renderTimer() {
  const l = st.left[st.block];
  $('clock').textContent = fmt(l);
  $('prog').style.width = (100 - l / DUR * 100) + '%';
  ORDER.forEach(b => {
    const el = $('st-' + b);
    el.querySelector('small').textContent = st.left[b] ? fmt(st.left[b]) : t('Klaar');
    el.classList.toggle('on', st.block === b);
    el.classList.toggle('done', !st.left[b]);
  });
  $('go').textContent = t(timer ? 'Pauze' : (st.left[st.block] ? 'Start' : 'Klaar'));
}
export function setBlock(b) { st.block = b; showBlock(b); renderTimer(); }
function tick() {
  const b = st.block;
  if (st.left[b] <= 0) return stop();
  st.left[b]--; S.ctx.session.inc(b); S.ctx.session.inc(SAVED[b]);
  if (st.left[b] % 10 === 0) S.ctx.session.persist();
  if (st.left[b] <= 0) {
    stop();
    const next = ORDER.find(x => st.left[x] > 0);
    if (next) {
      setBlock(next);
      start(); // gaat vanzelf door naar het volgende blok
      $('msg').textContent = t('{a} klaar, door naar {b}.', { a: t(LABEL[b]), b: t(LABEL[next]) });
    } else $('msg').textContent = t('Klaar voor vandaag. Goed gedaan!');
  }
  renderTimer();
}
export function start() {
  if (timer || !st.left[st.block]) return;
  timer = setInterval(tick, 1000);
  $('msg').textContent = ''; S.ctx.storage.persist(); renderTimer();
  // Dagtraining: in het speelblok gaat de microfoon vanzelf aan (tenzij je hem eerder uitzette).
  if (st.block !== 'name' && !P.listener && settings().useMic !== false) toggleMic();
}
export function stop() {
  if (timer) { clearInterval(timer); timer = null; }
  S.ctx.session.persist(); renderTimer();
}


export function setupTraining() {
  $('go').onclick = () => (timer ? stop() : start());
  ORDER.forEach(b => { $('st-' + b).onclick = () => { stop(); setBlock(b); }; });
}
