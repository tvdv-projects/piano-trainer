import { load, save, askPersist, dayKey } from './store.js?v=4';
import { NAMES, PHASES, KID_RANGE, ODE, drawStaff, rand, randomLine } from './music.js?v=4';
import { Listener, letterOf, NAMES12 } from './pitch.js?v=4';

const $ = id => document.getElementById(id);
const DUR = 300; // seconden per blok in de dagtraining
const pad = n => String(n).padStart(2, '0');
const fmt = s => Math.floor(s / 60) + ':' + pad(s % 60);
const secs = ms => (ms / 1000).toFixed(1).replace('.', ',') + ' s';

const data = load();
const today = dayKey(new Date());
const day = () => (data.days[today] ||= {});
const inc = (k, v = 1) => { const d = day(); d[k] = (d[k] || 0) + v; };
const persist = () => save(data);

// Weergave: 'training' (met timer), 'play' of 'name' (vrij oefenen).
let view = 'home';
let mode = 'training';
const st = { block: 'play', left: { play: DUR, name: DUR } };
let timer = null;

const ranges = () => (data.settings.kid ? KID_RANGE : PHASES[data.settings.phase]);
const pickRange = () => { const r = ranges(); return r[rand(0, r.length - 1)]; };

/* ---------- Spelen ---------- */
let playMode = 'single';           // 'single' (losse noten), 'line' (regel), 'ode'
let line = [], lineClef = 't', pos = 0, odePos = 0, lines = 0, noteAt = 0;
let listener = null;

function newLine() {
  pos = 0;
  if (playMode === 'ode') { line = ODE.slice(odePos, odePos + 8); lineClef = 't'; }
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
}
function drawPlay(labels = false) {
  const live = !!listener;
  drawStaff($('playSvg'), line, lineClef, { labels, current: live ? pos : -1, done: live ? pos - 1 : -1 });
}
function setPlayMode(m) {
  playMode = m; odePos = 0; line = [];
  ['mSingle', 'mRand', 'mOde'].forEach(id => $(id).classList.remove('on'));
  $({ single: 'mSingle', line: 'mRand', ode: 'mOde' }[m]).classList.add('on');
  $('stars').textContent = '';
  newLine();
}
function lineDone() {
  lines++;
  if (playMode === 'ode') { odePos += 8; if (odePos >= ODE.length) odePos = 0; }
  renderPlayInfo();
  newLine();
}
function renderPlayInfo() {
  const d = data.days[today] || {};
  const parts = [];
  if (d.playNotes) parts.push(`${d.playNotes} noten vandaag`, `gemiddeld ${secs(d.playAvgMs)} per noot`);
  if (lines && playMode !== 'single') parts.push(`${lines} ${lines === 1 ? 'regel' : 'regels'}`);
  $('playInfo').textContent = parts.join(' · ');
}

// De microfoon hoorde een (stabiele) noot.
function onNote(midi) {
  if (view !== 'practice' || $('pPlay').hidden || !line.length) return;
  activity();
  const target = line[pos] % 7;
  if (letterOf(midi) !== target) return; // fout: niets doen, gewoon verder zoeken
  const ms = performance.now() - noteAt;
  const d = day();
  d.playNotes = (d.playNotes || 0) + 1;
  d.playAvgMs = Math.round((d.playAvgMs || 0) + (ms - (d.playAvgMs || 0)) / d.playNotes);
  persist();
  pos++;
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
  setMicUi(); newLine();
}
function setMicUi() {
  const on = !!listener;
  $('mic').classList.toggle('on', on);
  $('mic').setAttribute('aria-pressed', on);
  $('micLbl').textContent = on ? 'Luistert' : 'Microfoon aan';
  $('manual').hidden = on;
  $('heard').hidden = !on;
  if (on) $('playHint').textContent = 'Speel de rode noot. Bij een herhaalde noot laat je de toets eerst los.';
  else if (!$('playHint').textContent.startsWith('De microfoon kon')) $('playHint').textContent = 'Zet de microfoon aan: de app hoort welke noot je speelt en gaat vanzelf door. Of controleer het zelf.';
}

/* ---------- Benoemen ---------- */
let nNote = null, nShownAt = 0, lock = false;
const CHEERS = ['Super!', 'Goed zo!', 'Top!', 'Knap!', 'Yes!'];
function buildKeys() {
  const n = data.settings.kid ? 5 : 7; // kinderstand: alleen C tot G
  $('keys').innerHTML = NAMES.slice(0, n).map((x, i) => `<button data-i="${i}">${x}</button>`).join('');
}
function nextName() {
  const [c, lo, hi] = pickRange();
  let v; do { v = rand(lo, hi); } while (v === nNote && hi > lo);
  nNote = v; lock = false;
  $('fb').textContent = '';
  [...$('keys').children].forEach(b => b.classList.remove('right', 'wrong'));
  drawStaff($('nameSvg'), [v], c);
  nShownAt = performance.now();
}
function answer(i) {
  if (lock || nNote === null) return;
  lock = true; activity();
  const d = day(), ok = nNote % 7 === i;
  d.total = (d.total || 0) + 1;
  if (ok) {
    d.correct = (d.correct || 0) + 1;
    const ms = performance.now() - nShownAt;
    d.avgMs = Math.round((d.avgMs || 0) + (ms - (d.avgMs || 0)) / d.correct);
  }
  const fb = $('fb'), name = NAMES[nNote % 7];
  const btns = $('keys').children;
  if (btns[i]) btns[i].classList.add(ok ? 'right' : 'wrong');
  if (!ok && btns[nNote % 7]) btns[nNote % 7].classList.add('right');
  fb.style.color = ok ? 'var(--ok)' : 'var(--bad)';
  fb.textContent = ok ? (data.settings.kid ? CHEERS[rand(0, CHEERS.length - 1)] + ' Het is een ' + name : 'Goed, ' + name) : 'Dat is een ' + name;
  $('nameInfo').textContent = `Vandaag ${d.correct || 0} van ${d.total} goed`;
  persist();
  setTimeout(nextName, ok ? 600 : 1500);
}

/* ---------- Tijd bijhouden ---------- */
// Dagtraining: de timer telt. Vrij oefenen: we tellen seconden zolang je de afgelopen 20 s actief was.
let lastActive = 0;
const activity = () => { lastActive = Date.now(); };
setInterval(() => {
  if (view !== 'practice' || mode === 'training' || document.hidden) return;
  if (Date.now() - lastActive > 20000) return;
  inc(mode === 'play' ? 'play' : 'name');
  if (Date.now() % 10000 < 1000) persist();
}, 1000);

/* ---------- Dagtraining met timer ---------- */
function showBlock(b) {
  $('pPlay').hidden = b !== 'play';
  $('pName').hidden = b !== 'name';
  if (b === 'name' && nNote === null) nextName();
  if (b === 'play' && !line.length) newLine();
}
function renderTimer() {
  const l = st.left[st.block];
  $('clock').textContent = fmt(l);
  $('prog').style.width = (100 - l / DUR * 100) + '%';
  $('stPlayS').textContent = st.left.play ? fmt(st.left.play) : 'Klaar';
  $('stNameS').textContent = st.left.name ? fmt(st.left.name) : 'Klaar';
  $('stPlay').classList.toggle('on', st.block === 'play');
  $('stName').classList.toggle('on', st.block === 'name');
  $('stPlay').classList.toggle('done', !st.left.play);
  $('stName').classList.toggle('done', !st.left.name);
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
    if (b === 'play' && st.left.name) { $('msg').textContent = 'Spelen klaar. Nu benoemen.'; setBlock('name'); }
    else $('msg').textContent = (st.left.play || st.left.name) ? 'Blok klaar.' : 'Klaar voor vandaag. Goed gedaan!';
  }
  renderTimer();
}
function start() {
  if (timer || !st.left[st.block]) return;
  timer = setInterval(tick, 1000);
  $('msg').textContent = ''; askPersist(); renderTimer();
  // Dagtraining: in het speelblok gaat de microfoon vanzelf aan (tenzij je hem eerder uitzette).
  if (st.block === 'play' && !listener && data.settings.useMic !== false) toggleMic();
}
function stop() {
  if (timer) { clearInterval(timer); timer = null; }
  persist(); renderTimer();
}

/* ---------- Dashboard ---------- */
const mins = d => (d ? Math.round(((d.play || 0) + (d.name || 0)) / 60) : 0);
function lastDays(n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); out.push(dayKey(x)); }
  return out;
}
function renderDash() {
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
  let week = 0, cor = 0, tot = 0, notes = 0, msSum = 0;
  k7.forEach(k => {
    const x = data.days[k]; if (!x) return;
    week += (x.play || 0) + (x.name || 0);
    cor += x.correct || 0; tot += x.total || 0;
    notes += x.playNotes || 0; msSum += (x.playAvgMs || 0) * (x.playNotes || 0);
  });
  $('dWeek').textContent = Math.round(week / 60);
  $('dAcc').textContent = tot ? Math.round(100 * cor / tot) + '%' : '–';
  $('dNotes').textContent = notes;
  $('dSpeed').textContent = notes ? secs(msSum / notes) : '–';
}

/* ---------- Instellingen ---------- */
function applySettings() {
  document.body.classList.toggle('kid', data.settings.kid);
  $('phase').value = data.settings.phase;
  $('phase').disabled = data.settings.kid;
  $('kid').checked = data.settings.kid;
  $('sens').value = data.settings.sensitivity;
  $('sub').textContent = data.settings.kid ? 'Kinderstand · noten C tot G' : 'Noten lezen, elke dag een beetje';
  listener?.setSensitivity(data.settings.sensitivity);
  buildKeys();
  nNote = null; line = []; odePos = 0;
}

/* ---------- Navigatie (via #hash, zodat terug-vegen werkt) ---------- */
let prevHash = '';
function route() {
  const h = location.hash.slice(1);
  stop();
  if (h !== 'spelen' && h !== 'training' && listener) { listener.stop(); listener = null; setMicUi(); if (line.length) drawPlay(); }
  $('vHome').hidden = $('vPractice').hidden = $('vSettings').hidden = true;
  if (h === 'instellingen') {
    view = 'settings';
    $('setBack').href = prevHash && prevHash !== '#instellingen' ? prevHash : '#';
    $('vSettings').hidden = false;
  } else if (h === 'training' || h === 'spelen' || h === 'benoemen') {
    view = 'practice';
    mode = { training: 'training', spelen: 'play', benoemen: 'name' }[h];
    $('pTitle').textContent = { training: 'Dagtraining', play: 'Spelen', name: 'Benoemen' }[mode];
    $('timerBox').hidden = mode !== 'training';
    $('vPractice').hidden = false;
    if (mode === 'training') setBlock(st.block); else showBlock(mode);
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
$('stPlay').onclick = () => { stop(); setBlock('play'); };
$('stName').onclick = () => { stop(); setBlock('name'); };
$('mSingle').onclick = () => setPlayMode('single');
$('mRand').onclick = () => setPlayMode('line');
$('mOde').onclick = () => setPlayMode('ode');
$('mic').onclick = toggleMic;
$('reveal').onclick = () => { activity(); drawPlay(true); };
$('again').onclick = () => { activity(); drawPlay(); };
$('good').onclick = () => { activity(); if (playMode === 'single') newLine(); else lineDone(); };
$('keys').onclick = e => { const b = e.target.closest('button'); if (b) answer(+b.dataset.i); };
$('phase').onchange = e => { data.settings.phase = e.target.value; persist(); applySettings(); };
$('kid').onchange = e => { data.settings.kid = e.target.checked; persist(); applySettings(); };
$('sens').oninput = e => { data.settings.sensitivity = +e.target.value; persist(); listener?.setSensitivity(+e.target.value); };
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
window.addEventListener('hashchange', route);

applySettings();
setMicUi();
route();
