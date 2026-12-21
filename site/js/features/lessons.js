// Feature: lessen. Lijst met het leerpad (#uitleg) en de uitleg-speler (#les-N) die een les afspeelt als filmpje
// (scènes met tekst, notenbalk, klavier en geluid). De lesinhoud staat in core/lessons.js.
import { $ } from '../ui/dom.js?v=35';
import { drawStaff, drawRhythm } from '../ui/staff.js?v=35';
import { parseRhythm, layout, totalBeats } from '../core/rhythm.js?v=35';
import { NAMES, keyOf, tok } from '../core/note.js?v=35';
import { LESSONS, PARTS, titleOf } from '../core/lessons.js?v=35';
import { t } from '../core/i18n.js?v=35';
import { PATH, status } from '../core/path.js?v=35';
import { pathContext, markLesson } from '../core/progress.js?v=35';
import { keepAwake } from '../adapters/wake-lock.js?v=35';

let session, sound;
const STEP = 560;      // ms tussen noten in een reeks
let lesson = null, idx = 0, playing = false, timers = [];

// Plek van noot nt op een balk, vanaf positie from. Dezelfde plek telt, ook als het teken uit de voortekening komt.
const findFrom = (notes, nt, from) => { const i = notes.slice(from).findIndex(x => tok(x).idx === tok(nt).idx); return i < 0 ? -1 : i + from; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

// Klavier tekenen: witte toetsen lo..hi, zwarte toetsen ter oriëntatie.
// hl en cur mogen noten met een teken zijn ('31#'): dan licht de zwarte toets op.
function drawKeys(el, { lo, hi, hl: hlIn = [], hlBlack: hlB = [], labels = false, cur: curIn = null, fingers = null }) {
  const n = hi - lo + 1;
  const hl = [], hlBlack = [...hlB];
  hlIn.forEach(t => { const k = keyOf(t); k.b !== undefined ? hlBlack.push(k.b) : hl.push(k.w); });
  const ck = curIn === null ? {} : keyOf(curIn), cur = ck.w ?? null, curB = ck.b ?? null;
  let w = '', b = '';
  for (let k = lo; k <= hi; k++) {
    const l = k % 7, i = k - lo;
    const cls = [hl.includes(k) ? 'hl' : '', cur === k ? 'cur' : ''].join(' ');
    const lbl = labels || l === 0 ? `<span>${l === 0 && k === 28 ? 'C·' : NAMES[l]}</span>` : '';
    const f = fingers && fingers[k] ? `<b class="fing">${fingers[k]}</b>` : '';
    w += `<i class="w ${cls}">${f}${labels || l === 0 ? lbl : ''}</i>`;
    if ([0, 1, 3, 4, 5].includes(l) && k < hi) {
      b += `<i class="b ${hlBlack.includes(k) ? 'hl' : ''} ${curB === k ? 'cur' : ''}" style="left:calc(${(i + 1) / n * 100}% - ${0.3 / n * 100}%);width:${0.6 / n * 100}%"></i>`;
    }
  }
  el.innerHTML = `<div class="ws">${w}</div>${b}`;
}

// Ritme van een scène: { r: 'q q h', time: [4, 4], counts, pitch, notes, tempo, click, countIn }.
const rhythmOf = sc => layout(parseRhythm(sc.rhythm.r, sc.rhythm), (sc.rhythm.time || [4, 4])[0]);

function render(scene, curNote = null, ptr = null) {
  const hasStaff = !!scene.staff || !!scene.rhythm;
  $('lsPaper').hidden = !hasStaff;
  if (scene.rhythm) {
    drawRhythm($('lsStaff'), rhythmOf(scene), { ...scene.rhythm, current: ptr && ptr.r !== undefined ? ptr.r : -1 });
    $('lsStaff2').hidden = true;
  } else if (hasStaff) {
    const s = scene.staff;
    drawStaff($('lsStaff'), s.notes, s.clef, { ...s, current: ptr ? ptr.cur1 : -1 });
    $('lsStaff2').hidden = !scene.staff2;
    if (scene.staff2) { const s2 = scene.staff2; drawStaff($('lsStaff2'), s2.notes, s2.clef, { ...s2, current: ptr ? ptr.cur2 : -1 }); }
  }
  $('lsKeys').hidden = !scene.keys;
  if (scene.keys) drawKeys($('lsKeys'), { ...scene.keys, cur: curNote });
}

function showScene(i, autoplay) {
  clearTimers();
  idx = Math.max(0, Math.min(lesson.scenes.length - 1, i));
  const sc = lesson.scenes[idx];
  $('lsText').textContent = sc.t;
  $('lsDots').innerHTML = lesson.scenes.map((_, k) => `<i class="${k === idx ? 'on' : k < idx ? 'done' : ''}"></i>`).join('');
  $('lsPrev').disabled = idx === 0;
  $('lsNext').textContent = t(idx === lesson.scenes.length - 1 ? 'Klaar' : 'Volgende');
  render(sc);
  // Reeks: noten lichten na elkaar op en klinken. Per balk loopt een wijzer mee (ook bij herhaalde noten).
  let at = 700;
  if (sc.seq) {
    const p = { p1: 0, p2: 0, cur1: -1, cur2: -1 };
    sc.seq.forEach(nt => {
      later(() => {
        const n1 = sc.staff ? findFrom(sc.staff.notes, nt, p.p1) : -1;
        const n2 = sc.staff2 ? findFrom(sc.staff2.notes, nt, p.p2) : -1;
        // Bij twee balken: eerst de bas afwerken, dan de vioolsleutel.
        if (sc.staff2 && n2 >= 0 && (p.p2 < sc.staff2.notes.length)) { p.cur2 = n2; p.p2 = n2 + 1; p.cur1 = -1; if (nt === 28 && n1 === 0) { p.cur1 = 0; p.p1 = 1; } }
        else if (n1 >= 0) { p.cur1 = n1; p.p1 = n1 + 1; p.cur2 = -1; }
        render(sc, nt, p);
        sound.play(nt, 0.45);
      }, at);
      at += STEP;
    });
    later(() => render(sc), at + 200);
    at += 500;
  }
  if (sc.play) later(() => sc.play.forEach(nt => sound.play(nt, 0.9)), 500);
  // Ritme: metronoom (optioneel met een maat voortellen) en de noten op hun echte lengte.
  if (sc.rhythm && sc.rhythm.listen !== false) {
    const R = sc.rhythm, items = rhythmOf(sc), per = (R.time || [4, 4])[0];
    const beat = 60000 / (R.tempo || 72), pre = R.countIn ? per : 0, beats = totalBeats(items) + pre;
    if (R.click !== false) for (let b = 0; b < beats; b++) later(() => sound.click(b % per === 0), at + b * beat);
    items.forEach((it, i) => {
      later(() => {
        render(sc, null, { r: i });
        if (!it.rest && !(i > 0 && items[i - 1].tie)) {
          let len = it.d; for (let j = i; items[j] && items[j].tie && items[j + 1]; j++) len += items[j + 1].d;
          sound.play(it.idx, len * beat * 0.9 / 1000);
        }
      }, at + (pre + it.start) * beat);
    });
    at += beats * beat;
    later(() => render(sc), at + 150);
    at += 400;
  }
  const dur = Math.max(at + 1200, 1600 + sc.t.length * 48);
  if (autoplay && playing) later(() => {
    if (idx < lesson.scenes.length - 1) showScene(idx + 1, true);
    else { setPlaying(false); finish(); }
  }, dur);
}

function setPlaying(on) {
  playing = on;
  $('lsPlay').textContent = t(on ? 'Pauze' : 'Afspelen');
  $('lsPlay').classList.toggle('on', on);
}

function finish() {
  const order = PATH.map(p => p.id), pos = order.indexOf(lesson.id);
  const next = LESSONS.find(l => l.id === order[pos + 1]);
  $('lsEnd').hidden = false;
  $('lsCtrl').hidden = true; // één set acties tegelijk
  $('lsPractice').href = '#oefen-' + lesson.id;
  $('lsNextLesson').hidden = !next;
  if (next) { $('lsNextLesson').href = '#les-' + next.id; $('lsNextLesson').textContent = 'Volgende: ' + next.title; }
  if (markLesson(session.data, lesson.id)) session.persist();
}

function openLesson(id) {
  lesson = LESSONS.find(l => l.id === id) || LESSONS[0];
  $('lsTitle').textContent = lesson.title;
  $('lsEnd').hidden = true; $('lsCtrl').hidden = false;
  setPlaying(true);
  showScene(0, true);
}
function stopLesson() { clearTimers(); setPlaying(false); }

function renderLessonList(el) {
  const ctx = pathContext(session.data);
  const row = id => {
    const l = LESSONS.find(x => x.id === id), st = status(PATH.find(p => p.id === id), ctx, titleOf);
    const n = PATH.findIndex(p => p.id === id) + 1;
    const badge = st.state === 'done' ? '<span class="lnum done">✓</span>' : `<span class="lnum ${st.state === 'ready' ? 'ready' : ''}">${n}</span>`;
    const sub = st.state === 'later' ? t('Later: {x}', { x: st.why }) : st.state === 'ready' ? t('Aanbevolen: nu aan de beurt') : l.sub;
    return `<a class="lrow ${st.state}" href="#les-${l.id}">${badge}<span><b>${l.title}</b><small>${sub}</small></span><svg class="chev"><use href="#i-chev"/></svg></a>`;
  };
  const doneN = PATH.filter(p => ctx.done.has(p.id)).length;
  el.innerHTML = `<p class="pathbar"><span style="width:${doneN / PATH.length * 100}%"></span></p><h2 class="gtitle">${t('Leerpad · {n} van {m} lessen', { n: doneN, m: PATH.length })}</h2>`
    + PARTS.map(p => {
      const items = p.ready ? PATH.filter(s => p.ids.includes(s.id)).map(s => row(s.id)).join('')
        : p.items.map(x => `<div class="lrow soon"><span class="lnum">·</span><span><b>${t(x)}</b><small>${t('Binnenkort')}</small></span></div>`).join('');
      return `<h2 class="gtitle">${p.title}</h2><div class="group">${items}</div>`;
    }).join('');
}


/** @type {import('../app/feature.js').Feature} */
export default {
  id: 'lessons',
  views: ['vUitleg', 'vLesson'],
  match: h => h === 'uitleg' || /^les-\d+$/.test(h),
  setup(ctx) {
    session = ctx.session; sound = ctx.sound;
  // Bediening
  $('lsPlay').onclick = () => { if (playing) { setPlaying(false); clearTimers(); } else { setPlaying(true); showScene(idx, true); } };
  $('lsPrev').onclick = () => { setPlaying(false); showScene(idx - 1, false); };
  $('lsNext').onclick = () => {
    if (idx === lesson.scenes.length - 1) { setPlaying(false); clearTimers(); finish(); return; }
    setPlaying(false); showScene(idx + 1, false);
  };
  $('lsReplay').onclick = () => { $('lsEnd').hidden = true; $('lsCtrl').hidden = false; setPlaying(true); showScene(0, true); };
  },
  enter(h) {
    stopLesson();
    keepAwake(h !== 'uitleg' && session.settings.awake !== false);
    $('vUitleg').hidden = h !== 'uitleg';
    $('vLesson').hidden = h === 'uitleg';
    if (h === 'uitleg') renderLessonList($('lessonList')); else openLesson(+h.slice(4));
  },
  leave() { stopLesson(); keepAwake(false); }
};
