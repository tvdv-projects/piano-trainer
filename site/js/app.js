import { load, save, askPersist, dayKey, exportText, importText } from './store.js?v=25';
import { NAMES, PHASES, KID_RANGE, SONGS, drawStaff, rand, randomLine, setNoteColors, NOTE_COLORS } from './music.js?v=25';
import { openLesson, stopLesson, renderLessonList, setLessonHooks, titleOf } from './uitleg.js?v=25';
import { nextStep, PATH } from './path.js?v=25';
const PATH_IDS = () => PATH.map(p => p.id);
import { Listener, letterOf, NAMES12 } from './pitch.js?v=25';
import { playRight, playWrong, playTone, VOICES, setVoice, unlockAudio } from './sound.js?v=25';

const $ = id => document.getElementById(id);
// Bij elke release ophogen, samen met version.json en ?v= in index.html en de imports.
const APP_VERSION = 25;
const DUR = 300; // seconden per blok in de dagtraining
const pad = n => String(n).padStart(2, '0');
const fmt = s => Math.floor(s / 60) + ':' + pad(s % 60);
const secs = ms => (ms / 1000).toFixed(1).replace('.', ',') + ' s';

// Altijd bovenaan beginnen: iOS zet na een herlaadactie anders de oude scrollpositie terug.
try { history.scrollRestoration = 'manual'; } catch (e) {}
const data = load();
const today = dayKey(new Date());
const day = () => (data.days[today] ||= {});
const inc = (k, v = 1) => { const d = day(); d[k] = (d[k] || 0) + v; };
const persist = () => save(data);

// Weergave: 'training' (met timer), of vrij oefenen: 'rush' (Note Rush), 'play' (spelen) of 'name' (benoemen).
let view = 'home';
let mode = 'training';
const ORDER = ['rush', 'play', 'name'];
const LABEL = { rush: 'Note Rush', play: 'Spelen', name: 'Benoemen', ear: 'Gehoor' };
const st = { block: 'rush', left: { rush: DUR, play: DUR, name: DUR } };
let timer = null;

// Oefening bij een les: tijdelijk eigen bereik en doel.
// mode: 'name' (benoemen), 'play' (spelen, regels) of 'rush' (losse noten). goal = aantal goede noten.
const PRACTICE = {
  0: { mode: 'play', ranges: [['t', 28, 32]], goal: 20, hint: 'Speel met vinger 1 tot en met 5 op C tot en met G. Ronde vingers, ontspannen pols.' },
  1: { mode: 'name', ranges: [['t', 28, 35]], goal: 15, piano: true, hint: 'Zoek de juiste toets op het klavier. Tip: de C staat links van de twee zwarte toetsen.' },
  2: { mode: 'name', ranges: [['t', 28, 32]], goal: 20, hint: 'Lijn of tussenruimte? Tel vanaf de middelste C.' },
  3: { mode: 'name', ranges: [['t', 28, 38]], goal: 25, hint: 'Gebruik je ankernoten: de middelste C en de G.' },
  6: { mode: 'play', ranges: [['t', 28, 33]], goal: 24, hint: 'Lees de vorm: stap of sprong, omhoog of omlaag.' },
  5: { mode: 'name', ranges: [['t', 25, 28], ['t', 38, 42]], goal: 20, hint: 'Tel vanaf een noot die je kent: de middelste C of de bovenste lijn (F).' },
  4: { mode: 'name', ranges: [['b', 18, 28]], goal: 25, hint: 'Ankernoten in de bas: de F tussen de puntjes en de middelste C erboven.' }
};
let override = null, oefenCount = 0;
const ranges = () => (override ? override.ranges : data.settings.kid ? KID_RANGE : PHASES[data.settings.phase]);
function oefenHit(n = 1) {
  if (!override) return;
  oefenCount = Math.min(override.goal, oefenCount + n);
  $('oefenFill').style.width = (oefenCount / override.goal * 100) + '%';
  $('oefenTxt').textContent = `${oefenCount} van ${override.goal}`;
  if (oefenCount >= override.goal && !override.done) {
    override.done = true;
    data.practiced ||= [];
    if (!data.practiced.includes(override.id)) data.practiced.push(override.id);
    persist();
    $('oefenDone').hidden = false;
  }
}
const pickRange = () => { const r = ranges(); return r[rand(0, r.length - 1)]; };

/* ---------- Spelen ---------- */
let playMode = 'single';           // 'single' (Note Rush: losse noten), 'line' (regel), 'song' (liedje)
let songMode = 'line';             // laatste keuze binnen Spelen
let line = [], lineClef = 't', pos = 0, odePos = 0, lines = 0, noteAt = 0;
let listener = null;

function newLine() {
  pos = 0;
  if (playMode === 'song') { line = song().notes.slice(odePos, odePos + 8); lineClef = 't'; }
  else {
    const [c, lo, hi] = pickRange();
    lineClef = c;
    if (playMode === 'single') {
      let v; do { v = rand(lo, hi); } while (line.length === 1 && v === line[0] && hi > lo);
      line = [v];
    } else line = randomLine(lo, hi, data.settings.kid ? 4 : 6);
  }
  drawPlay();
  noteAt = performance.now();
  if (playMode === 'song') renderPlayInfo();
}
function drawPlay(labels = false) {
  const live = !!listener;
  drawStaff($('playSvg'), line, lineClef, { labels, current: live ? pos : -1, done: live ? pos - 1 : -1 });
}
function setPlayMode(m) {
  stopPlayback(false);
  playMode = m; odePos = 0; line = [];
  $('playBtn').hidden = m === 'single';
  if (m !== 'single') songMode = m;
  $('mRand').classList.toggle('on', m === 'line');
  $('mOde').classList.toggle('on', m === 'song');
  $('songSel').hidden = m !== 'song';
  $('songNav').hidden = m !== 'song';
  $('seg').hidden = m === 'single';
  $('playTitle').textContent = m === 'single' ? 'Note Rush' : 'Spelen';
  $('stars').textContent = '';
  newLine();
}
const song = () => SONGS.find(x => x.id === data.settings.song) || SONGS[0];
function lineDone() {
  lines++;
  if (override && !listener) oefenHit(line.length); // zelf gecontroleerd: hele regel telt
  if (playMode === 'song') {
    odePos += 8;
    if (odePos >= song().notes.length) { odePos = 0; $('stars').textContent = 'Liedje af!'; }
  }
  renderPlayInfo();
  newLine();
}
function renderPlayInfo() {
  const d = data.days[today] || {};
  const parts = [];
  if (d.playNotes) parts.push(`${d.playNotes} noten vandaag`, `gemiddeld ${secs(d.playAvgMs)} per noot`);
  if (playMode === 'song') { const n = song().notes.length; parts.unshift(`${song().title} · regel ${Math.floor(odePos / 8) + 1} van ${Math.ceil(n / 8)}`); }
  else if (lines && playMode !== 'single') parts.push(`${lines} ${lines === 1 ? 'regel' : 'regels'}`);
  $('playInfo').textContent = parts.join(' · ');
}

/* ---------- Afspelen ---------- */
const BEAT = 0.62; // seconden per tel (ongeveer 97 per minuut)
let playback = null, micMuteUntil = 0;
function stopPlayback(reset = true) {
  if (!playback) return;
  clearTimeout(playback.timer);
  playback = null;
  micMuteUntil = performance.now() + 400;
  $('playBtn').textContent = 'Afspelen';
  $('playBtn').classList.remove('on');
  if (reset) {
    if (playMode === 'song') { odePos = 0; line = song().notes.slice(0, 8); }
    pos = 0; drawPlay(); renderPlayInfo(); noteAt = performance.now();
  }
}
function startPlayback() {
  if (playback) return stopPlayback();
  const isSong = playMode === 'song';
  const notes = isSong ? song().notes : line.slice();
  const dur = isSong ? song().dur : line.map(() => 1);
  playback = { i: 0, timer: null };
  $('playBtn').textContent = 'Stop';
  $('playBtn').classList.add('on');
  const step = () => {
    if (!playback) return;
    const i = playback.i;
    if (i >= notes.length) return stopPlayback();
    if (isSong) {
      const page = Math.floor(i / 8) * 8;
      if (page !== odePos || line.length === 0) { odePos = page; line = notes.slice(page, page + 8); renderPlayInfo(); }
    }
    const cur = isSong ? i - odePos : i;
    drawStaff($('playSvg'), line, lineClef, { current: cur, done: -1 });
    micMuteUntil = performance.now() + dur[i] * BEAT * 1000 + 400;
    playTone(notes[i], dur[i] * BEAT * 0.92);
    playback.i++;
    playback.timer = setTimeout(step, dur[i] * BEAT * 1000);
  };
  if (isSong) lineClef = 't';
  step();
}

// De microfoon hoorde een (stabiele) noot.
function onNote(midi) {
  if (view !== 'practice' || $('pPlay').hidden || !line.length) return;
  if (playback || performance.now() < micMuteUntil) return; // niet je eigen afspeelgeluid tellen
  activity();
  const target = line[pos] % 7;
  if (letterOf(midi) !== target) return; // fout: niets doen, gewoon verder zoeken
  const ms = performance.now() - noteAt;
  const d = day();
  d.playNotes = (d.playNotes || 0) + 1;
  d.playAvgMs = Math.round((d.playAvgMs || 0) + (ms - (d.playAvgMs || 0)) / d.playNotes);
  persist();
  pos++;
  oefenHit();
  noteAt = performance.now();
  if (playMode === 'single') {
    $('stars').textContent = ms < 1500 ? '★★★' : ms < 3000 ? '★★' : '★';
    drawStaff($('playSvg'), line, lineClef, { done: 0 });
    renderPlayInfo();
    setTimeout(newLine, 450);
  } else if (pos >= line.length) {
    drawStaff($('playSvg'), line, lineClef, { done: line.length - 1 });
    setTimeout(lineDone, 600);
  } else drawPlay();
}
function onHear(midi) {
  $('heard').textContent = 'Ik hoor: ' + (midi === null ? '–' : NAMES12[((midi % 12) + 12) % 12]);
}
async function toggleMic() {
  if (listener) {
    listener.stop(); listener = null;
    data.settings.useMic = false; persist();
    setMicUi(); drawPlay(); return;
  }
  const l = new Listener({ onNote, onHear, sensitivity: data.settings.sensitivity });
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('geen microfoon');
    await l.start();
    listener = l;
    data.settings.useMic = true; persist();
    askPersist();
  } catch (e) {
    $('playHint').textContent = 'De microfoon kon niet starten. Geef de site toegang tot de microfoon (Safari: aA › Website-instellingen) of controleer het zelf met de knoppen.';
  }
  setMicUi(); drawPlay(); noteAt = performance.now(); // zelfde noot houden, niets laten verspringen
}
/* ---------- Spectrumpaneel ---------- */
const toPct = rms => Math.max(0, Math.min(100, (20 * Math.log10(Math.max(rms, 1e-6)) + 60) / 60 * 100));
let scopeOn = false;
function drawScope() {
  if (!listener || $('pPlay').hidden || view !== 'practice') { scopeOn = false; return; }
  const cv = $('spec'), dpr = window.devicePixelRatio || 1;
  const W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  const spec = listener.spectrum(), sr = listener.ctx.sampleRate, binHz = sr / (spec.length * 2);
  const N = 48, fLo = 60, fHi = 2000, acc = getComputedStyle(document.body).getPropertyValue('--acc') || '#ef4a35';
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
  if (listener.freq > 0 && listener.midi !== null) {
    const x = Math.log(listener.freq / fLo) / Math.log(fHi / fLo) * W;
    if (x >= 0 && x <= W) { g.fillStyle = getComputedStyle(document.body).getPropertyValue('--ink'); g.fillRect(x - 1, 0, 2, H); }
  }
  const lv = toPct(listener.level), th = toPct(listener.threshold);
  $('lvl').style.width = lv + '%';
  $('lvl').classList.toggle('low', listener.level < listener.threshold);
  $('thr').style.left = th + '%';
  $('hz').textContent = listener.midi !== null && listener.freq > 0
    ? `${Math.round(listener.freq)} Hz · ${NAMES12[((listener.midi % 12) + 12) % 12]}${Math.floor(listener.midi / 12) - 1}`
    : (listener.level < listener.threshold ? 'te zacht' : 'geen duidelijke toon');
  requestAnimationFrame(drawScope);
}
function startScope() { if (!scopeOn && listener) { scopeOn = true; requestAnimationFrame(drawScope); } }

function setMicUi() {
  const on = !!listener;
  $('mic').classList.toggle('on', on);
  $('mic').setAttribute('aria-pressed', on);
  $('micLbl').textContent = on ? 'Luistert' : 'Microfoon aan';
  $('manual').hidden = on;
  $('heard').style.visibility = on ? 'visible' : 'hidden';
  $('scope').hidden = !on;
  if (on) startScope();
  if (on) $('playHint').textContent = 'Speel de rode noot. Bij een herhaalde noot laat je de toets eerst los.';
  else if (!$('playHint').textContent.startsWith('De microfoon kon')) $('playHint').textContent = 'Zet de microfoon aan: de app hoort welke noot je speelt en gaat vanzelf door. Of controleer het zelf.';
}

/* ---------- Benoemen ---------- */
let nNote = null, nShownAt = 0, lock = false, nRange = [28, 32];
const CHEERS = ['Super!', 'Goed zo!', 'Top!', 'Knap!', 'Yes!'];
const pianoMode = () => (override && override.piano) || data.settings.nameInput === 'piano';
function buildKeys() {
  const n = data.settings.kid ? 5 : 7; // kinderstand: alleen C tot G
  $('keys').innerHTML = NAMES.slice(0, n).map((x, i) => `<button data-i="${i}"${data.settings.colorNotes ? ` style="border-bottom:5px solid ${NOTE_COLORS[i]}"` : ''}>${x}</button>`).join('');
  $('keys').hidden = pianoMode();
  $('piano').hidden = !pianoMode();
  $('nText').classList.toggle('on', !pianoMode());
  $('nPiano').classList.toggle('on', pianoMode());
}
// Bereik van het klavier: vanaf de C onder het notenbereik, minstens twee octaven (kinderstand: één),
// zodat je echt het juiste octaaf moet zoeken. Per sleutel vast, zodat het klavier niet verspringt.
function pianoSpan(lo, hi) {
  const start = Math.floor(lo / 7) * 7;
  let end = start + (data.settings.kid ? 7 : 14);
  while (end < hi) end += 7;
  return [start, end];
}
// Schermklavier met de witte toetsen van lo tot en met hi; zwarte toetsen ter oriëntatie.
function buildPiano(lo, hi) {
  const n = hi - lo + 1;
  let w = '', b = '';
  for (let k = lo; k <= hi; k++) {
    const l = k % 7, i = k - lo;
    const mode = data.settings.keyLabels || 'c';
    const lbl = mode === 'all' ? `<span>${k === 28 ? 'C·' : NAMES[l]}</span>` : (mode === 'c' && l === 0 ? `<span>${k === 28 ? 'C·' : 'C'}</span>` : '');
    w += `<button data-k="${k}" aria-label="${NAMES[l]}${Math.floor(k / 7)}">${lbl}</button>`;
    // Zwarte toets rechts van C, D, F, G en A (niet na de laatste toets).
    if ([0, 1, 3, 4, 5].includes(l) && k < hi) b += `<i style="left:calc(${(i + 1) / n * 100}% - ${0.3 / n * 100}%);width:${0.6 / n * 100}%"></i>`;
  }
  $('piano').innerHTML = `<div class="white">${w}</div>${b}`;
}
function nextName() {
  const [c, lo, hi] = pickRange();
  let v; do { v = rand(lo, hi); } while (v === nNote && hi > lo);
  nNote = v; lock = false; nRange = [lo, hi];
  $('fb').textContent = '';
  [...$('keys').children].forEach(b => b.classList.remove('right', 'wrong'));
  if (pianoMode()) buildPiano(...pianoSpan(lo, hi));
  drawStaff($('nameSvg'), [v], c);
  nShownAt = performance.now();
}
function answer(i, key = null) {
  if (lock || nNote === null) return;
  lock = true; activity();
  const d = day(), ok = key === null ? nNote % 7 === i : key === nNote;
  d.total = (d.total || 0) + 1;
  if (ok) {
    oefenHit();
    d.correct = (d.correct || 0) + 1;
    const ms = performance.now() - nShownAt;
    d.avgMs = Math.round((d.avgMs || 0) + (ms - (d.avgMs || 0)) / d.correct);
  }
  if (data.settings.sound !== false) ok ? playRight(nNote) : playWrong();
  const fb = $('fb'), name = NAMES[nNote % 7];
  if (key === null) {
    const btns = $('keys').children;
    if (btns[i]) btns[i].classList.add(ok ? 'right' : 'wrong');
    if (!ok && btns[nNote % 7]) btns[nNote % 7].classList.add('right');
  } else {
    $('piano').querySelector(`[data-k="${key}"]`)?.classList.add(ok ? 'right' : 'wrong');
    if (!ok) $('piano').querySelector(`[data-k="${nNote}"]`)?.classList.add('right');
  }
  fb.style.color = ok ? 'var(--ok)' : 'var(--bad)';
  const wrongOctave = key !== null && !ok && key % 7 === nNote % 7;
  fb.textContent = ok ? (data.settings.kid ? CHEERS[rand(0, CHEERS.length - 1)] + ' Het is een ' + name : 'Goed, ' + name)
    : wrongOctave ? 'Goede naam, verkeerd octaaf: zie de groene toets' : 'Dat is een ' + name;
  $('nameInfo').textContent = `Vandaag ${d.correct || 0} van ${d.total} goed`;
  persist();
  setTimeout(nextName, ok ? 600 : 1500);
}

/* ---------- Gehoor ---------- */
let eNote = null, eClef = 't', eLock = true, eLo = 28;
function buildEarKeys() {
  const n = data.settings.kid ? 5 : 7;
  $('earKeys').innerHTML = NAMES.slice(0, n).map((x, i) => `<button data-i="${i}"${data.settings.colorNotes ? ` style="border-bottom:5px solid ${NOTE_COLORS[i]}"` : ''}>${x}</button>`).join('');
}
function playEar() {
  if (eNote === null) return;
  activity();
  const ref = data.settings.earRef !== false;
  const refNote = Math.floor(eLo / 7) * 7; // de C onder het bereik
  if (ref) { playTone(refNote, 0.6); setTimeout(() => playTone(eNote, 0.9), 850); }
  else playTone(eNote, 0.9);
}
function nextEar(autoplay = true) {
  const [c, lo, hi] = pickRange();
  let v; do { v = rand(lo, hi); } while (v === eNote && hi > lo);
  eNote = v; eClef = c; eLo = lo; eLock = false;
  $('earFb').textContent = '';
  [...$('earKeys').children].forEach(b => b.classList.remove('right', 'wrong'));
  drawStaff($('earSvg'), [], c);
  $('earPlay').textContent = 'Nog eens horen';
  if (autoplay) playEar();
}
function answerEar(i) {
  if (eLock || eNote === null) return;
  eLock = true; activity();
  const d = day(), ok = eNote % 7 === i, name = NAMES[eNote % 7];
  d.earTotal = (d.earTotal || 0) + 1;
  if (ok) d.earCorrect = (d.earCorrect || 0) + 1;
  const btns = $('earKeys').children;
  btns[i]?.classList.add(ok ? 'right' : 'wrong');
  if (!ok) btns[eNote % 7]?.classList.add('right');
  $('earFb').style.color = ok ? 'var(--ok)' : 'var(--bad)';
  $('earFb').textContent = ok ? 'Goed, het was een ' + name : 'Het was een ' + name;
  drawStaff($('earSvg'), [eNote], eClef, { labels: true, done: ok ? 0 : -1 });
  $('earInfo').textContent = `Vandaag ${d.earCorrect || 0} van ${d.earTotal} goed`;
  persist();
  if (ok) setTimeout(() => nextEar(), 1400);
  else { if (data.settings.sound !== false) playWrong(); setTimeout(() => playTone(eNote, 0.9), 500); setTimeout(() => nextEar(), 2600); }
}

/* ---------- Tijd bijhouden ---------- */
// Dagtraining: de timer telt. Vrij oefenen: we tellen seconden zolang je de afgelopen 20 s actief was.
let lastActive = 0;
const activity = () => { lastActive = Date.now(); };
setInterval(() => {
  if (view !== 'practice' || mode === 'training' || document.hidden) return;
  if (Date.now() - lastActive > 20000) return;
  inc(mode);
  if (Date.now() % 10000 < 1000) persist();
}, 1000);

/* ---------- Dagtraining met timer ---------- */
function showBlock(b) {
  const isPlay = b === 'rush' || b === 'play';
  $('pPlay').hidden = !isPlay;
  $('pName').hidden = b !== 'name';
  $('pEar').hidden = b !== 'ear';
  if (b === 'name' && nNote === null) nextName();
  if (isPlay) {
    startScope();
    const want = b === 'rush' ? 'single' : songMode;
    if (playMode !== want || !line.length) setPlayMode(want);
  }
}
function renderTimer() {
  const l = st.left[st.block];
  $('clock').textContent = fmt(l);
  $('prog').style.width = (100 - l / DUR * 100) + '%';
  ORDER.forEach(b => {
    const el = $('st-' + b);
    el.querySelector('small').textContent = st.left[b] ? fmt(st.left[b]) : 'Klaar';
    el.classList.toggle('on', st.block === b);
    el.classList.toggle('done', !st.left[b]);
  });
  $('go').textContent = timer ? 'Pauze' : (st.left[st.block] ? 'Start' : 'Klaar');
}
function setBlock(b) { st.block = b; showBlock(b); renderTimer(); }
function tick() {
  const b = st.block;
  if (st.left[b] <= 0) return stop();
  st.left[b]--; inc(b);
  if (st.left[b] % 10 === 0) persist();
  if (st.left[b] <= 0) {
    stop();
    const next = ORDER.find(x => st.left[x] > 0);
    if (next) {
      setBlock(next);
      start(); // gaat vanzelf door naar het volgende blok
      $('msg').textContent = `${LABEL[b]} klaar, door naar ${LABEL[next]}.`;
    } else $('msg').textContent = 'Klaar voor vandaag. Goed gedaan!';
  }
  renderTimer();
}
function start() {
  if (timer || !st.left[st.block]) return;
  timer = setInterval(tick, 1000);
  $('msg').textContent = ''; askPersist(); renderTimer();
  // Dagtraining: in het speelblok gaat de microfoon vanzelf aan (tenzij je hem eerder uitzette).
  if (st.block !== 'name' && !listener && data.settings.useMic !== false) toggleMic();
}
function stop() {
  if (timer) { clearInterval(timer); timer = null; }
  persist(); renderTimer();
}

/* ---------- Leerpad ---------- */
const pathCtx = () => ({
  done: new Set(data.lessons || []),
  phase: data.settings.kid ? 1 : +data.settings.phase,
  days: Object.values(data.days).filter(d => mins(d) > 0).length
});
setLessonHooks({
  isDone: id => (data.lessons || []).includes(id),
  markDone: id => { data.lessons ||= []; if (!data.lessons.includes(id)) { data.lessons.push(id); persist(); } },
  ctx: pathCtx
});
function renderToday() {
  const ctx = pathCtx(), step = nextStep(ctx, titleOf), todayMin = mins(data.days[today]);
  let html;
  const toPractice = PATH_IDS().find(id => (data.lessons || []).includes(id) && !(data.practiced || []).includes(id) && PRACTICE[id]);
  if (toPractice !== undefined) {
    html = `<div class="today lesson"><span class="tl">Volgende stap</span><b>Oefen: ${titleOf(toPractice)}</b><span>Korte oefening bij de les van net (${PRACTICE[toPractice].goal} noten)</span>
      <div class="tbtns"><a class="btn primary" href="#oefen-${toPractice}">Oefenen</a><a class="btn" href="#les-${toPractice}">Les opnieuw</a></div></div>`;
  } else if (step) {
    html = `<a class="today lesson" href="#les-${step.id}"><span class="tl">Volgende stap</span><b>Les: ${titleOf(step.id)}</b><span>Korte uitleg van 1 à 2 minuten</span></a>`;
  } else if (todayMin < 15) {
    html = `<a class="today" href="#training"><span class="tl">Vandaag</span><b>Doe je dagtraining</b><span>${todayMin ? `Nog ${15 - todayMin} minuten te gaan` : '15 minuten: Note Rush, spelen en benoemen'}</span></a>`;
  } else {
    html = `<div class="today done"><span class="tl">Vandaag</span><b>Goed gedaan, je hebt vandaag geoefend!</b><span>Zin in meer? Probeer Gehoor of een liedje bij Spelen.</span></div>`;
  }
  $('today').innerHTML = html;
}
// Nieuw onderwerp in een oefening: eerst de uitleg aanbieden.
const CONCEPTS = [{ lesson: 4, text: 'Nieuw: de bassleutel', test: () => ranges().some(r => r[0] === 'b') }];
const dismissed = new Set();
function checkConcept() {
  const c = CONCEPTS.find(c => !dismissed.has(c.lesson) && !(data.lessons || []).includes(c.lesson) && c.test());
  $('concept').hidden = !c;
  if (c) { $('conceptText').textContent = c.text + ': bekijk eerst de uitleg (1 min)'; $('conceptGo').href = '#les-' + c.lesson; $('conceptX').onclick = () => { dismissed.add(c.lesson); $('concept').hidden = true; }; }
}

/* ---------- Dashboard ---------- */
const mins = d => (d ? Math.round(((d.rush || 0) + (d.play || 0) + (d.name || 0) + (d.ear || 0)) / 60) : 0);
function lastDays(n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); out.push(dayKey(x)); }
  return out;
}
function renderDash() {
  renderToday();
  {
    const ids = PATH_IDS(), seen = ids.filter(id => (data.lessons || []).includes(id)).length;
    const done = ids.filter(id => (data.practiced || []).includes(id)).length;
    $('dPathSeen').style.width = (seen / ids.length * 100) + '%';
    $('dPathDone').style.width = (done / ids.length * 100) + '%';
    $('dPathTxt').textContent = `${done} van ${ids.length} lessen afgerond` + (seen > done ? ` · ${seen - done} nog oefenen` : '');
    const nx = nextStep(pathCtx(), titleOf);
    $('dPathNext').textContent = nx ? 'Volgende les: ' + titleOf(nx.id) : (done === ids.length ? 'Deel 1 helemaal klaar!' : '');
  }
  const k14 = lastDays(14), k7 = k14.slice(7);
  const max = Math.max(10, ...k14.map(k => mins(data.days[k])));
  $('bars').innerHTML = k14.map(k => {
    const m = mins(data.days[k]);
    return `<i class="${m >= 10 ? 'on' : ''} ${k === today ? 'today' : ''}" style="height:${Math.max(6, m / max * 100)}%" title="${k}: ${m} min"></i>`;
  }).join('');
  let streak = 0; const d = new Date();
  if (!mins(data.days[today])) d.setDate(d.getDate() - 1);
  while (mins(data.days[dayKey(d)]) > 0 && streak < 3650) { streak++; d.setDate(d.getDate() - 1); }
  $('dStreak').textContent = streak;
  $('dToday').textContent = mins(data.days[today]);
  let week = 0, cor = 0, tot = 0, notes = 0, msSum = 0, ec = 0, et = 0;
  k7.forEach(k => {
    const x = data.days[k]; if (!x) return;
    week += (x.rush || 0) + (x.play || 0) + (x.name || 0) + (x.ear || 0);
    ec += x.earCorrect || 0; et += x.earTotal || 0;
    cor += x.correct || 0; tot += x.total || 0;
    notes += x.playNotes || 0; msSum += (x.playAvgMs || 0) * (x.playNotes || 0);
  });
  $('dWeek').textContent = Math.round(week / 60);
  $('dAcc').textContent = tot ? Math.round(100 * cor / tot) + '%' : '–';
  $('dEar').textContent = et ? Math.round(100 * ec / et) + '%' : '–';
  $('dSpeed').textContent = notes ? secs(msSum / notes) : '–';
}

/* ---------- Instellingen ---------- */
function applySettings() {
  document.body.classList.toggle('kid', data.settings.kid);
  $('phase').value = data.settings.phase;
  $('phase').disabled = data.settings.kid;
  $('kid').checked = data.settings.kid;
  $('sens').value = data.settings.sensitivity;
  $('sound').checked = data.settings.sound !== false;
  $('sub').textContent = data.settings.kid ? 'Kinderstand · noten C tot G' : 'Noten lezen, elke dag een beetje';
  listener?.setSensitivity(data.settings.sensitivity);
  setNoteColors(data.settings.colorNotes);
  $('colorNotes').checked = !!data.settings.colorNotes;
  $('keyLabels').value = data.settings.keyLabels || 'c';
  $('theme').value = data.settings.theme || 'system';
  document.documentElement.dataset.theme = data.settings.theme || 'system';
  setVoice(data.settings.voice || 'piano');
  $('voice').value = data.settings.voice || 'piano';
  buildKeys(); buildEarKeys();
  $('earRef').checked = data.settings.earRef !== false;
  nNote = null; line = []; odePos = 0; eNote = null;
  $('earPlay').textContent = 'Speel noot';
}

/* ---------- Navigatie (via #hash, zodat terug-vegen werkt) ---------- */
let prevHash = '';
function route() {
  const h = location.hash.slice(1);
  stop();
  stopPlayback(false);
  if (!['noterush', 'spelen', 'training'].includes(h) && listener) { listener.stop(); listener = null; setMicUi(); if (line.length) drawPlay(); }
  $('vHome').hidden = $('vPractice').hidden = $('vSettings').hidden = true;
  stopLesson();
  if (override && !h.startsWith('oefen-')) { override = null; nNote = null; line = []; buildKeys(); }
  $('oefenBox').hidden = true;
  if (h === 'uitleg' || h.startsWith('les-')) {
    $('vHome').hidden = $('vPractice').hidden = $('vSettings').hidden = true;
    view = 'uitleg';
    $('vUitleg').hidden = h !== 'uitleg';
    $('vLesson').hidden = h === 'uitleg';
    if (h === 'uitleg') renderLessonList($('lessonList')); else openLesson(+h.slice(4));
    prevHash = location.hash; window.scrollTo(0, 0); return;
  }
  $('vUitleg').hidden = $('vLesson').hidden = true;
  if (h === 'instellingen') {
    view = 'settings';
    $('setBack').href = prevHash && prevHash !== '#instellingen' ? prevHash : '#';
    $('vSettings').hidden = false;
  } else if (h.startsWith('oefen-') && PRACTICE[+h.slice(6)]) {
    const id = +h.slice(6), p = PRACTICE[id];
    override = { ...p, id, done: false }; oefenCount = 0;
    view = 'practice'; mode = p.mode;
    $('pTitle').textContent = 'Oefenen: ' + titleOf(id);
    $('timerBox').hidden = true; $('vPractice').hidden = false;
    $('oefenBox').hidden = false; $('oefenDone').hidden = true; $('oefenHint').textContent = p.hint;
    $('oefenLes').href = '#les-' + id;
    nNote = null; line = []; buildKeys();
    showBlock(p.mode === 'play' ? 'play' : p.mode);
    if (p.mode === 'play') setPlayMode('line');
    oefenHit(0); activity();
  } else if (['training', 'noterush', 'spelen', 'benoemen', 'gehoor'].includes(h)) {
    view = 'practice';
    mode = { training: 'training', noterush: 'rush', spelen: 'play', benoemen: 'name', gehoor: 'ear' }[h];
    $('pTitle').textContent = mode === 'training' ? 'Dagtraining' : LABEL[mode];
    $('timerBox').hidden = mode !== 'training';
    $('vPractice').hidden = false;
    if (mode === 'training') setBlock(st.block); else showBlock(mode);
    checkConcept();
    renderPlayInfo();
    activity();
  } else {
    view = 'home';
    $('vHome').hidden = false;
    renderDash();
  }
  prevHash = location.hash || '#';
  window.scrollTo(0, 0);
}

/* ---------- Gebeurtenissen ---------- */
$('go').onclick = () => (timer ? stop() : start());
ORDER.forEach(b => { $('st-' + b).onclick = () => { stop(); setBlock(b); }; });
$('mRand').onclick = () => setPlayMode('line');
$('mOde').onclick = () => setPlayMode('song');
$('songSel').innerHTML = [...new Set(SONGS.map(x => x.group))].map(g => `<optgroup label="${g}">` + SONGS.filter(x => x.group === g).map(x => `<option value="${x.id}">${x.title}</option>`).join('') + '</optgroup>').join('');
$('playBtn').onclick = startPlayback;
$('earPlay').onclick = () => (eNote === null ? nextEar() : playEar());
$('earKeys').onclick = e => { const b = e.target.closest('button'); if (b) answerEar(+b.dataset.i); };
$('voice').innerHTML = Object.entries(VOICES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');
const demo = () => {
  unlockAudio();          // direct in de tik, anders blokkeert iOS het geluid
  playTone(28, 0.4);      // eerste toon meteen
  [30, 32, 35].forEach((n, i) => setTimeout(() => playTone(n, i === 2 ? 1.2 : 0.4), (i + 1) * 320));
};
$('voice').onchange = e => { data.settings.voice = e.target.value; setVoice(e.target.value); persist(); demo(); };
$('voiceTry').onclick = demo;
$('keyLabels').onchange = e => { data.settings.keyLabels = e.target.value; persist(); };
$('colorNotes').onchange = e => { data.settings.colorNotes = e.target.checked; persist(); applySettings(); };
$('theme').onchange = e => { data.settings.theme = e.target.value; persist(); document.documentElement.dataset.theme = e.target.value; };

/* ---------- Welkomstgids (eerste keer) ---------- */
let wIdx = 0;
const wSlides = () => [...$('wSlides').children].filter(x => !(standaloneNow() && x.id === 'wInstall')); // vanaf beginscherm: installatiestap overslaan
function standaloneNow() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
function wShow(i) {
  const sl = wSlides(); wIdx = Math.max(0, Math.min(sl.length - 1, i));
  [...$('wSlides').children].forEach(x => { x.hidden = x !== sl[wIdx]; });
  $('wDots').innerHTML = sl.map((_, k) => `<i class="${k === wIdx ? 'on' : ''}"></i>`).join('');
  $('wNext').textContent = wIdx === sl.length - 1 ? 'Beginnen' : 'Volgende';
  $('wSkip').hidden = wIdx === sl.length - 1;
}
function wOpen() { $('welcome').hidden = false; wShow(0); }
function wClose() { $('welcome').hidden = true; data.settings.onboarded = true; persist(); }
$('wNext').onclick = () => { if (wIdx === wSlides().length - 1) wClose(); else wShow(wIdx + 1); };
$('wSkip').onclick = wClose;
$('wAgain').onclick = () => { location.hash = ''; wOpen(); };
// Bestaande gebruikers (met voortgang) slaan de gids over.
if (!data.settings.onboarded && Object.keys(data.days).length) { data.settings.onboarded = true; persist(); }
if (!data.settings.onboarded) wOpen();

$('earRef').onchange = e => { data.settings.earRef = e.target.checked; persist(); };
// Terugspoelen in de liedjesmodus.
const goPage = p => {
  stopPlayback(false);
  const last = Math.floor((song().notes.length - 1) / 8) * 8;
  odePos = Math.max(0, Math.min(last, p));
  newLine(); renderPlayInfo();
};
$('songStart').onclick = () => goPage(0);
$('songPrev').onclick = () => goPage(odePos - 8);
$('songNext').onclick = () => goPage(odePos + 8);
$('songSel').value = song().id;
$('songSel').onchange = e => { stopPlayback(false); data.settings.song = e.target.value; persist(); odePos = 0; newLine(); renderPlayInfo(); };
$('mic').onclick = toggleMic;
$('reveal').onclick = () => { activity(); drawPlay(true); };
$('again').onclick = () => { activity(); drawPlay(); };
$('good').onclick = () => { activity(); if (playMode === 'single') newLine(); else lineDone(); };
$('keys').onclick = e => { const b = e.target.closest('button'); if (b) answer(+b.dataset.i); };
$('piano').onclick = e => { const b = e.target.closest('button'); if (b) answer(null, +b.dataset.k); };
const setInput = m => { data.settings.nameInput = m; persist(); buildKeys(); if (m === 'piano' && nNote !== null) buildPiano(...pianoSpan(...nRange)); };
$('nText').onclick = () => setInput('text');
$('nPiano').onclick = () => setInput('piano');
$('phase').onchange = e => {
  data.settings.phase = e.target.value; persist(); applySettings();
  const needBass = +e.target.value >= 3 && !(data.lessons || []).includes(4);
  $('phaseTip').hidden = !needBass;
};
$('kid').onchange = e => { data.settings.kid = e.target.checked; persist(); applySettings(); };
$('sound').onchange = e => { data.settings.sound = e.target.checked; persist(); };
$('sens').oninput = e => { data.settings.sensitivity = +e.target.value; persist(); listener?.setSensitivity(+e.target.value); };
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });

/* ---------- Back-up ---------- */
const setMsg = (t, err = false) => { $('setMsg').textContent = t; $('setMsg').classList.toggle('err', err); };
$('expCopy').onclick = async () => {
  try { await navigator.clipboard.writeText(exportText(data)); setMsg('Gekopieerd. Plak het ergens om te bewaren, of in de app op een ander apparaat.'); }
  catch (e) { $('impText').value = exportText(data); $('impText').select(); setMsg('Kopiëren lukte niet. De back-up staat in het tekstvak: selecteer en kopieer hem zelf.', true); }
};
$('expFile').onclick = () => {
  const blob = new Blob([exportText(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `pianotraining-${today}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  setMsg('Bestand gedownload.');
};
function doImport(text) {
  try {
    const n = importText(data, text);
    persist(); renderDash(); $('impText').value = '';
    setMsg(`Teruggezet: ${n} ${n === 1 ? 'dag' : 'dagen'} samengevoegd.`);
  } catch (e) { setMsg(e.message, true); }
}
$('impGo').onclick = () => { if (!$('impText').value.trim()) return setMsg('Plak eerst een back-up in het tekstvak.', true); doImport($('impText').value); };
$('impText').oninput = () => setMsg('');
$('impFile').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(doImport); e.target.value = ''; };

/* ---------- Updates ---------- */
$('ver').textContent = 'Versie ' + APP_VERSION;
$('verLbl').firstChild.textContent = 'Versie ' + APP_VERSION;
async function latestVersion() {
  const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('niet bereikbaar');
  return (await r.json()).version;
}
async function checkUpdate(manual = false) {
  if (manual) $('updState').textContent = 'Bezig met zoeken…';
  try {
    const v = await latestVersion();
    const newer = v > APP_VERSION;
    $('updBanner').hidden = !newer;
    $('updText').textContent = `Versie ${v} is beschikbaar`;
    $('updState').textContent = newer ? `Versie ${v} is beschikbaar` : 'Je hebt de nieuwste versie';
    $('updCheck').textContent = newer ? 'Bijwerken' : 'Zoek naar update';
    $('updCheck').classList.toggle('primary', newer);
    return newer;
  } catch (e) {
    if (manual) $('updState').textContent = 'Geen verbinding. Probeer het later opnieuw.';
    return false;
  }
}
// Haalt de nieuwste versie op: leegt de offline-cache, ververst de service worker en laadt opnieuw.
async function updateNow() {
  persist();
  $('updState').textContent = 'Bijwerken…';
  try {
    if ('caches' in window) for (const k of await caches.keys()) await caches.delete(k);
    const reg = await navigator.serviceWorker?.getRegistration();
    await reg?.update();
  } catch (e) { /* toch opnieuw laden */ }
  location.reload();
}
$('updCheck').onclick = async () => { if ($('updCheck').classList.contains('primary')) return updateNow(); await checkUpdate(true); };
$('updNow').onclick = updateNow;
checkUpdate();
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });

/* ---------- Beginscherm en offline ---------- */
const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if (standalone) document.documentElement.classList.add('standalone');

// Installeren: Chrome/Android geeft een echte installatievraag; iPhone/iPad via het deelmenu (Apple staat geen knop toe).
let installPrompt = null;
const isAndroid = /Android/i.test(navigator.userAgent);
function setupInstall(root) {
  const show = os => {
    root.querySelectorAll('[data-tabs] button').forEach(b => b.classList.toggle('on', b.dataset.os === os));
    root.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== os; });
  };
  root.querySelectorAll('[data-tabs] button').forEach(b => { b.onclick = () => show(b.dataset.os); });
  root.querySelector('[data-installnow]').onclick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt(); await installPrompt.userChoice.catch(() => {}); installPrompt = null; refreshInstall();
  };
  show(isAndroid ? 'android' : 'ios');
}
function refreshInstall() {
  const sa = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  document.querySelectorAll('[data-install]').forEach(r => {
    r.querySelector('[data-native]').hidden = !installPrompt;
  });
  $('installBox').hidden = sa; $('installTitle').hidden = sa; // al op beginscherm: niet nodig
}
document.querySelectorAll('[data-install]').forEach(setupInstall);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; refreshInstall(); });
window.addEventListener('appinstalled', () => { installPrompt = null; refreshInstall(); });
refreshInstall();
$('installBtn').onclick = () => { $('instMsg').textContent = ''; $('installModal').hidden = false; };
$('instClose').onclick = () => { $('installModal').hidden = true; };
$('installModal').onclick = e => { if (e.target.id === 'installModal') $('installModal').hidden = true; };
$('instCopy').onclick = async () => {
  try { await navigator.clipboard.writeText(exportText(data)); $('instMsg').classList.remove('err'); $('instMsg').textContent = 'Back-up gekopieerd. Ga verder met stap 2.'; }
  catch (e) { $('instMsg').classList.add('err'); $('instMsg').textContent = 'Kopiëren lukte niet. Gebruik Instellingen › Back-up maken › Download bestand.'; }
};
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  // Neemt een nieuwe service worker het over (na een update), dan één keer opnieuw laden met de nieuwste versie.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return;
    reloaded = true; persist(); location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
}
window.addEventListener('hashchange', route);
// Eerste tik ergens in de app: geluid alvast vrijgeven (iOS).
document.addEventListener('pointerdown', () => unlockAudio(), { once: true, capture: true });

applySettings();
setMicUi();
route();
window.addEventListener('pageshow', () => window.scrollTo(0, 0));
setTimeout(() => window.scrollTo(0, 0), 50);
