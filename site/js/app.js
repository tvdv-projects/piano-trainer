import { load, save, askPersist, dayKey } from './store.js';
import { NAMES, PHASES, KID_RANGE, ODE, drawStaff, rand, randomLine } from './music.js';

const $ = id => document.getElementById(id);
const DUR = 300; // seconden per blok
const pad = n => String(n).padStart(2, '0');
const fmt = s => Math.floor(s / 60) + ':' + pad(s % 60);

const data = load();
const today = dayKey(new Date());
const day = () => (data.days[today] ||= { play: 0, name: 0, correct: 0, total: 0, avgMs: 0 });

// Sessiestatus (alleen in het geheugen).
const st = { block: 'play', left: { play: DUR, name: DUR }, mode: 'rand' };
let timer = null;
let line = [], lineClef = 't', odePos = 0, lines = 0;
let nNote = null, nClef = 't', nShownAt = 0, lock = false;

const ranges = () => (data.settings.kid ? KID_RANGE : PHASES[data.settings.phase]);
const pickRange = () => { const r = ranges(); return r[rand(0, r.length - 1)]; };
const persist = () => save(data);

/* ---------- Spelen ---------- */
function newLine() {
  if (st.mode === 'ode') {
    line = ODE.slice(odePos, odePos + 8);
    lineClef = 't';
  } else {
    const [c, lo, hi] = pickRange();
    lineClef = c;
    line = randomLine(lo, hi, data.settings.kid ? 4 : 6);
  }
  drawStaff($('playSvg'), line, lineClef);
  $('playInfo').textContent = lines ? `${lines} ${lines === 1 ? 'regel' : 'regels'} gespeeld` : '';
}
function setMode(m) {
  st.mode = m; odePos = 0;
  $('mRand').classList.toggle('on', m === 'rand');
  $('mOde').classList.toggle('on', m === 'ode');
  newLine();
}

/* ---------- Benoemen ---------- */
const CHEERS = ['Super!', 'Goed zo!', 'Top!', 'Knap!', 'Yes!'];
function buildKeys() {
  const n = data.settings.kid ? 5 : 7; // kinderstand: alleen C tot G
  $('keys').innerHTML = NAMES.slice(0, n).map((x, i) => `<button data-i="${i}">${x}</button>`).join('');
}
function nextName() {
  const [c, lo, hi] = pickRange();
  let v;
  do { v = rand(lo, hi); } while (v === nNote && hi > lo);
  nNote = v; nClef = c; lock = false;
  $('fb').textContent = '';
  drawStaff($('nameSvg'), [v], c);
  nShownAt = performance.now();
}
function answer(i) {
  if (lock || nNote === null) return;
  lock = true;
  const d = day();
  const ok = nNote % 7 === i;
  d.total++;
  if (ok) {
    d.correct++;
    const ms = Math.round(performance.now() - nShownAt);
    // Lopend gemiddelde van de zoektijd bij goede antwoorden.
    d.avgMs = d.avgMs ? Math.round(d.avgMs + (ms - d.avgMs) / d.correct) : ms;
  }
  const fb = $('fb');
  fb.style.color = ok ? 'var(--ok)' : 'var(--bad)';
  const name = NAMES[nNote % 7];
  fb.textContent = ok
    ? (data.settings.kid ? CHEERS[rand(0, CHEERS.length - 1)] + ' Het is een ' + name : 'Goed, ' + name)
    : 'Dat is een ' + name;
  persist(); renderStats();
  setTimeout(nextName, ok ? 600 : 1500);
}

/* ---------- Timer ---------- */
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
  $('pPlay').hidden = st.block !== 'play';
  $('pName').hidden = st.block !== 'name';
  $('go').textContent = timer ? 'Pauze' : (st.left[st.block] ? 'Start' : 'Klaar');
}
function setBlock(b) {
  st.block = b;
  renderTimer();
  if (b === 'name' && nNote === null) nextName();
}
function tick() {
  const b = st.block;
  if (st.left[b] <= 0) return stop();
  st.left[b]--;
  day()[b]++;
  if (st.left[b] % 10 === 0) { persist(); renderStats(); }
  if (st.left[b] <= 0) {
    stop();
    if (b === 'play' && st.left.name) {
      $('msg').textContent = 'Spelen klaar. Nu benoemen.';
      setBlock('name');
    } else {
      $('msg').textContent = (st.left.play || st.left.name) ? 'Blok klaar.' : 'Klaar voor vandaag. Goed gedaan!';
    }
  }
  renderTimer();
}
function start() {
  if (timer || !st.left[st.block]) return;
  timer = setInterval(tick, 1000);
  $('msg').textContent = '';
  askPersist();
  renderTimer();
}
function stop() {
  if (timer) { clearInterval(timer); timer = null; }
  persist(); renderTimer(); renderStats();
}

/* ---------- Statistieken ---------- */
function minutes(d) { return d ? Math.round(((d.play || 0) + (d.name || 0)) / 60) : 0; }
function renderStats() {
  const t = data.days[today];
  $('todayMin').textContent = minutes(t);
  $('acc').textContent = t && t.total ? Math.round(100 * t.correct / t.total) + '%' : '–';
  let html = '';
  for (let i = 13; i >= 0; i--) {
    const x = new Date(); x.setDate(x.getDate() - i);
    const k = dayKey(x), m = minutes(data.days[k]);
    html += `<i class="${m >= 10 ? 'on' : m > 0 ? 'half' : ''}" title="${k}: ${m} min"></i>`;
  }
  $('days').innerHTML = html;
  // Dagen op rij: vandaag telt mee als je al geoefend hebt; anders tellen we vanaf gisteren.
  let streak = 0;
  const d = new Date();
  if (!minutes(data.days[today])) d.setDate(d.getDate() - 1);
  while (minutes(data.days[dayKey(d)]) > 0 && streak < 3650) { streak++; d.setDate(d.getDate() - 1); }
  $('streak').textContent = streak;
}

/* ---------- Instellingen ---------- */
function applySettings() {
  document.body.classList.toggle('kid', data.settings.kid);
  $('phase').value = data.settings.phase;
  $('phase').disabled = data.settings.kid;
  $('kid').checked = data.settings.kid;
  $('sub').textContent = data.settings.kid ? 'Kinderstand · noten C tot G' : '5 minuten spelen, 5 minuten benoemen';
  buildKeys();
  nNote = null;
  if (st.block === 'name') nextName();
  odePos = 0;
  newLine();
}

/* ---------- Gebeurtenissen ---------- */
$('go').onclick = () => (timer ? stop() : start());
$('stPlay').onclick = () => { stop(); setBlock('play'); };
$('stName').onclick = () => { stop(); setBlock('name'); };
$('mRand').onclick = () => setMode('rand');
$('mOde').onclick = () => setMode('ode');
$('reveal').onclick = () => drawStaff($('playSvg'), line, lineClef, { labels: true });
$('again').onclick = () => drawStaff($('playSvg'), line, lineClef);
$('good').onclick = () => {
  lines++;
  if (st.mode === 'ode') { odePos += 8; if (odePos >= ODE.length) odePos = 0; }
  newLine();
};
$('keys').onclick = e => { const b = e.target.closest('button'); if (b) answer(+b.dataset.i); };
$('openSettings').onclick = () => { $('settings').hidden = false; $('closeSettings').focus(); };
$('closeSettings').onclick = () => { $('settings').hidden = true; };
$('settings').onclick = e => { if (e.target.id === 'settings') $('settings').hidden = true; };
$('phase').onchange = e => { data.settings.phase = e.target.value; persist(); applySettings(); };
$('kid').onchange = e => { data.settings.kid = e.target.checked; persist(); applySettings(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('settings').hidden = true; });
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });

applySettings();
renderTimer();
renderStats();
