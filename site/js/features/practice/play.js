// Spelen en Note Rush: noten op de balk, de microfoon hoort wat je speelt. Ook liedjes en afspelen.
import { $ } from '../../ui/dom.js?v=35';
import { drawStaff } from '../../ui/staff.js?v=35';
import { secs } from '../../core/util.js?v=35';
import { randomLine, letterOf, NAMES12, midiName } from '../../core/note.js?v=35';
import { SONGS } from '../../core/songs.js?v=35';
import { runningAvg } from '../../core/stats.js?v=35';
import { MicInput } from '../../adapters/input-mic.js?v=35';
import { S, settings, activity, pickRange, oefenHit, track } from './shared.js?v=35';
import { readKey, pickWeighted } from '../../core/notestats.js?v=35';
import { t } from '../../core/i18n.js?v=35';

/** Toestand van Spelen. playMode: 'single' (Note Rush), 'line' (regels) of 'song' (liedje). songMode = laatste keuze binnen Spelen. */
export const P = { playMode: 'single', songMode: 'line', line: [], odePos: 0, listener: null };

let micError = false; // er staat een microfoonfout in de hint
let lineClef = 't', pos = 0, lines = 0, noteAt = 0, missed = -1; // missed = positie waar de microfoon al een fout telde

export function newLine() {
  pos = 0; missed = -1;
  if (P.playMode === 'song') { P.line = song().notes.slice(P.odePos, P.odePos + 8); lineClef = 't'; }
  else {
    const [c, lo, hi] = pickRange();
    lineClef = c;
    if (P.playMode === 'single') {
      // Note Rush: lastige noten vaker (samen hooguit 40%), niet twee keer dezelfde na elkaar.
      const cand = [];
      for (let x = lo; x <= hi; x++) if (!(P.line.length === 1 && x === P.line[0]) || hi === lo) cand.push(x);
      P.line = [cand[pickWeighted(cand.map(x => [readKey(c, x)]), S.ctx.session.stats)]];
    } else P.line = randomLine(lo, hi, settings().kid ? 4 : 6);
  }
  setReveal(false);
  drawPlay();
  noteAt = performance.now();
  if (P.playMode === 'song') renderPlayInfo();
}
export function drawPlay(labels = false) {
  const live = !!P.listener;
  drawStaff($('playSvg'), P.line, lineClef, { labels, current: live ? pos : -1, done: live ? pos - 1 : -1 });
}
export function setPlayMode(m) {
  stopPlayback(false);
  P.playMode = m; P.odePos = 0; P.line = [];
  $('playBtn').hidden = m === 'single';
  if (m !== 'single') P.songMode = m;
  $('mRand').classList.toggle('on', m === 'line'); $('mRand').setAttribute('aria-pressed', m === 'line');
  $('mOde').classList.toggle('on', m === 'song'); $('mOde').setAttribute('aria-pressed', m === 'song');
  $('songSel').hidden = m !== 'song';
  $('songNav').hidden = m !== 'song';
  $('seg').hidden = m === 'single';
  $('playTitle').textContent = t(m === 'single' ? 'Note Rush' : 'Spelen');
  $('stars').textContent = '';
  newLine();
}
export const song = () => SONGS.find(x => x.id === settings().song) || SONGS[0];
export function lineDone() {
  lines++;
  if (S.override && !P.listener) oefenHit(P.line.length); // zelf gecontroleerd: hele regel telt
  if (P.playMode === 'song') {
    P.odePos += 8;
    if (P.odePos >= song().notes.length) { P.odePos = 0; $('stars').textContent = t('Liedje af!'); }
  }
  renderPlayInfo();
  newLine();
}
export function renderPlayInfo() {
  const d = S.ctx.session.data.days[S.ctx.session.today] || {};
  const parts = [];
  if (d.playNotes) parts.push(`${d.playNotes} noten vandaag`, `gemiddeld ${secs(d.playAvgMs)} per noot`);
  if (P.playMode === 'song') { const n = song().notes.length; parts.unshift(`${song().title} · regel ${Math.floor(P.odePos / 8) + 1} van ${Math.ceil(n / 8)}`); }
  else if (lines && P.playMode !== 'single') parts.push(`${lines} ${lines === 1 ? 'regel' : 'regels'}`);
  $('playInfo').textContent = parts.join(' · ');
}

/* ---------- Afspelen ---------- */
const BEAT = 0.62; // seconden per tel (ongeveer 97 per minuut)
let playback = null, micMuteUntil = 0;
export function stopPlayback(reset = true) {
  if (!playback) return;
  clearTimeout(playback.timer);
  playback = null;
  micMuteUntil = performance.now() + 400;
  $('playBtn').textContent = t('Afspelen');
  $('playBtn').classList.remove('on');
  if (reset) {
    if (P.playMode === 'song') { P.odePos = 0; P.line = song().notes.slice(0, 8); }
    pos = 0; drawPlay(); renderPlayInfo(); noteAt = performance.now();
  }
}
export function startPlayback() {
  if (playback) return stopPlayback();
  const isSong = P.playMode === 'song';
  const notes = isSong ? song().notes : P.line.slice();
  const dur = isSong ? song().dur : P.line.map(() => 1);
  playback = { i: 0, timer: null };
  $('playBtn').textContent = t('Stop');
  $('playBtn').classList.add('on');
  const step = () => {
    if (!playback) return;
    const i = playback.i;
    if (i >= notes.length) return stopPlayback();
    if (isSong) {
      const page = Math.floor(i / 8) * 8;
      if (page !== P.odePos || P.line.length === 0) { P.odePos = page; P.line = notes.slice(page, page + 8); renderPlayInfo(); }
    }
    const cur = isSong ? i - P.odePos : i;
    drawStaff($('playSvg'), P.line, lineClef, { current: cur, done: -1 });
    micMuteUntil = performance.now() + dur[i] * BEAT * 1000 + 400;
    S.ctx.sound.play(notes[i], dur[i] * BEAT * 0.92);
    playback.i++;
    playback.timer = setTimeout(step, dur[i] * BEAT * 1000);
  };
  if (isSong) lineClef = 't';
  step();
}

// De microfoon hoorde een (stabiele) noot.
function onNote(midi) {
  if (!S.active || $('pPlay').hidden || !P.line.length) return;
  if (playback || performance.now() < micMuteUntil) return; // niet je eigen afspeelgeluid tellen
  activity();
  const target = P.line[pos] % 7, key = readKey(lineClef, P.line[pos]);
  if (letterOf(midi) !== target) {
    // Fout: gewoon verder zoeken. Eén keer per noot telt hij mee, half zo zwaar (kan ook aan de herkenning liggen).
    if (missed !== pos) { missed = pos; track(key, { ok: false, w: 0.5, as: NAMES12[((midi % 12) + 12) % 12].replace('#', '♯') }); }
    return;
  }
  const ms = performance.now() - noteAt;
  track(key, { ok: true, ms: missed === pos ? null : ms });
  const d = S.ctx.session.day();
  d.playNotes = (d.playNotes || 0) + 1;
  d.playAvgMs = runningAvg(d.playAvgMs, ms, d.playNotes);
  S.ctx.session.persist();
  pos++;
  oefenHit();
  noteAt = performance.now();
  if (P.playMode === 'single') {
    $('stars').textContent = ms < 1500 ? '★★★' : ms < 3000 ? '★★' : '★';
    drawStaff($('playSvg'), P.line, lineClef, { done: 0 });
    renderPlayInfo();
    setTimeout(newLine, 450);
  } else if (pos >= P.line.length) {
    drawStaff($('playSvg'), P.line, lineClef, { done: P.line.length - 1 });
    setTimeout(lineDone, 600);
  } else drawPlay();
}
function onHear(midi) {
  $('heard').textContent = t('Ik hoor:') + ' ' + (midi === null ? '–' : NAMES12[((midi % 12) + 12) % 12]);
}
export async function toggleMic() {
  if (P.listener) {
    P.listener.stop(); P.listener = null;
    S.ctx.session.set('useMic', false);
    setMicUi(); drawPlay(); return;
  }
  // iOS: de klankcontext houdt het audiosysteem op 'afspelen', waardoor de microfoon alleen stilte krijgt.
  // Daarom eerst sluiten; de synth maakt later vanzelf een nieuwe.
  S.ctx.sound.reset?.(true);
  const l = new MicInput({ onNote, onHear, onSilent: micSilent, sensitivity: settings().sensitivity });
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('geen microfoon');
    await l.start();
    P.listener = l;
    S.ctx.session.set('useMic', true);
    S.ctx.storage.persist();
  } catch (e) {
    $('playHint').textContent = t('De microfoon kon niet starten. Geef de site toegang tot de microfoon (Safari: aA › Website-instellingen) of controleer het zelf met de knoppen.'); micError = true;
  }
  setMicUi(); drawPlay(); noteAt = performance.now(); // zelfde noot houden, niets laten verspringen
}
/* ---------- Spectrumpaneel ---------- */
/** Accentkleur als rgb() via een element dat color: var(--acc) heeft. */
const accColor = () => getComputedStyle(document.querySelector('.back')).color;
const toPct = rms => Math.max(0, Math.min(100, (20 * Math.log10(Math.max(rms, 1e-6)) + 60) / 60 * 100));
let scopeOn = false;
function drawScope() {
  if (!P.listener || $('pPlay').hidden || !S.active) { scopeOn = false; return; }
  const cv = $('spec'), dpr = window.devicePixelRatio || 1;
  const W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  const spec = P.listener.spectrum(), sr = P.listener.ctx.sampleRate, binHz = sr / (spec.length * 2);
  const N = 48, fLo = 60, fHi = 2000, acc = accColor();
  const bw = W / N;
  for (let i = 0; i < N; i++) {
    const a = fLo * (fHi / fLo) ** (i / N), b = fLo * (fHi / fLo) ** ((i + 1) / N);
    let m = 0;
    for (let k = Math.floor(a / binHz); k <= Math.ceil(b / binHz) && k < spec.length; k++) m = Math.max(m, spec[k]);
    const h = Math.max(2, (m / 255) * H);
    g.fillStyle = acc; g.globalAlpha = 0.35 + 0.65 * (m / 255);
    g.fillRect(i * bw + 1, H - h, bw - 2, h);
  }
  g.globalAlpha = 1;
  // Markering op de herkende toonhoogte.
  if (P.listener.freq > 0 && P.listener.midi !== null) {
    const x = Math.log(P.listener.freq / fLo) / Math.log(fHi / fLo) * W;
    if (x >= 0 && x <= W) { g.fillStyle = getComputedStyle(document.body).color; g.fillRect(x - 1, 0, 2, H); }
  }
  const lv = toPct(P.listener.level), th = toPct(P.listener.threshold);
  $('lvl').style.width = lv + '%';
  $('lvl').classList.toggle('low', P.listener.level < P.listener.threshold);
  $('thr').style.left = th + '%';
  $('hz').textContent = P.listener.midi !== null && P.listener.freq > 0
    ? `${Math.round(P.listener.freq)} Hz · ${midiName(P.listener.midi)}`
    : (P.listener.level < P.listener.threshold ? 'te zacht' : 'geen duidelijke toon');
  requestAnimationFrame(drawScope);
}
export function startScope() { if (!scopeOn && P.listener) { scopeOn = true; requestAnimationFrame(drawScope); } }

export function setMicUi() {
  const on = !!P.listener;
  $('mic').classList.toggle('on', on);
  $('mic').setAttribute('aria-pressed', on);
  $('micLbl').textContent = t(on ? 'Luistert' : 'Zet microfoon aan');
  $('manual').hidden = on;
  $('heard').style.visibility = on ? 'visible' : 'hidden';
  $('scope').hidden = !on;
  if (on) startScope();
  if (on) { micError = false; $('playHint').textContent = t('Speel de rode noot. Bij een herhaalde noot laat je de toets eerst los.'); }
  else if (!micError) $('playHint').textContent = t('Zet de microfoon aan: de app hoort welke noot je speelt en gaat vanzelf door. Of controleer het zelf.');
}


/** Knop 'Toon namen' / 'Verberg namen'. */
function setReveal(on) { $('reveal').setAttribute('aria-pressed', on); $('reveal').textContent = t(on ? 'Verberg namen' : 'Toon namen'); }

/** De microfoon geeft niets door: uitzetten en zeggen wat je kunt doen. */
function micSilent() {
  if (!P.listener) return;
  P.listener.stop(); P.listener = null;
  $('playHint').textContent = t('De microfoon geeft geen geluid door. Tik nog eens op de microfoonknop. Helpt dat niet, sluit de app dan helemaal af en open hem opnieuw.'); micError = true;
  setMicUi(); if (P.line.length) drawPlay();
}

/** Microfoon uit (bij verlaten van het speelscherm). */
export function stopMic() { if (P.listener) { P.listener.stop(); P.listener = null; setMicUi(); if (P.line.length) drawPlay(); } }

/** Knoppen koppelen. */
export function setupPlay() {
  $('mRand').onclick = () => setPlayMode('line');
  $('mOde').onclick = () => setPlayMode('song');
  $('songSel').innerHTML = [...new Set(SONGS.map(x => x.group))].map(g => `<optgroup label="${g}">` + SONGS.filter(x => x.group === g).map(x => `<option value="${x.id}">${x.title}</option>`).join('') + '</optgroup>').join('');
  $('playBtn').onclick = startPlayback;
  // Terugspoelen in de liedjesmodus.
  const goPage = p => {
    stopPlayback(false);
    const last = Math.floor((song().notes.length - 1) / 8) * 8;
    P.odePos = Math.max(0, Math.min(last, p));
    newLine(); renderPlayInfo();
  };
  $('songStart').onclick = () => goPage(0);
  $('songPrev').onclick = () => goPage(P.odePos - 8);
  $('songNext').onclick = () => goPage(P.odePos + 8);
  $('songSel').value = song().id;
  $('songSel').onchange = e => { stopPlayback(false); S.ctx.session.set('song', e.target.value); P.odePos = 0; newLine(); renderPlayInfo(); };
  $('mic').onclick = toggleMic;
  $('reveal').onclick = () => { activity(); const on = $('reveal').getAttribute('aria-pressed') !== 'true'; setReveal(on); drawPlay(on); };
  $('again').onclick = () => { activity(); drawPlay(); };
  $('good').onclick = () => { activity(); if (P.playMode === 'single') newLine(); else lineDone(); };
}
