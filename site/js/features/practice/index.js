// Feature: oefenen. Eén scherm (vPractice) met panelen voor Spelen/Note Rush, Benoemen en Gehoor,
// in drie smaken: vrij oefenen (#noterush, #spelen, #benoemen, #gehoor), de dagtraining (#training)
// en de oefening bij een les (#oefen-N, configuratie in core/practice.js).
import { $ } from '../../ui/dom.js?v=35';
import { PRACTICE } from '../../core/practice.js?v=35';
import { titleOf } from '../../core/lessons.js?v=35';
import { weakest, keyLabel } from '../../core/notestats.js?v=35';
import { S, LABEL, ranges, activity, oefenHit } from './shared.js?v=35';
import { P, setupPlay, setPlayMode, stopPlayback, stopMic, renderPlayInfo, setMicUi } from './play.js?v=35';
import { N, setupName, buildKeys } from './name.js?v=35';
import { E, setupEar, buildEarKeys, emptyStaff } from './ear.js?v=35';
import { setupTraining, showBlock, setBlock, stop, st, restoreTraining } from './training.js?v=35';
import { setupRhythm, stopRhythm } from './rhythm.js?v=35';
import { keepAwake } from '../../adapters/wake-lock.js?v=35';
import { t } from '../../core/i18n.js?v=35';

const FREE = { training: 'training', noterush: 'rush', spelen: 'play', benoemen: 'name', gehoor: 'ear' };
const KEEP_MIC = ['noterush', 'spelen', 'training'];
const lessonId = h => (/^oefen-\d+$/.test(h) && PRACTICE[+h.slice(6)] ? +h.slice(6) : null);

// Nieuw onderwerp in een oefening: eerst de uitleg aanbieden.
const CONCEPTS = [{ lesson: 4, text: 'Nieuw: de bassleutel', test: () => ranges().some(r => r[0] === 'b') }];
const dismissed = new Set();
function checkConcept() {
  const lessons = S.ctx.session.data.lessons;
  const c = CONCEPTS.find(c => !dismissed.has(c.lesson) && !lessons.includes(c.lesson) && c.test());
  $('concept').hidden = !c;
  if (c) { $('conceptText').textContent = t('{x}: bekijk eerst de uitleg (1 min)', { x: t(c.text) }); $('conceptGo').href = '#les-' + c.lesson; $('conceptX').onclick = () => { dismissed.add(c.lesson); $('concept').hidden = true; }; }
}

/** Alles stilzetten bij wisselen van scherm. */
function halt(next) {
  S.tally = {}; $('weakNow').hidden = true;
  stop();
  stopRhythm();
  stopPlayback(false);
  if (!KEEP_MIC.includes(next)) stopMic();
  if (S.override && lessonId(next) === null && next !== 'lastig') { S.override = null; N.note = null; P.line = []; buildKeys(); }
  $('oefenBox').hidden = true;
}

/** Na een gewijzigde instelling: knoppen opnieuw opbouwen en met een nieuwe noot beginnen. */
function applySettings() {
  P.listener?.setSensitivity(S.ctx.session.settings.sensitivity);
  buildKeys(); buildEarKeys();
  N.note = null; P.line = []; P.odePos = 0; E.note = null;
  $('earPlay').textContent = t('Speel noot');
  emptyStaff();
}

/** Oefening ‘Lastige noten’: Benoemen met alleen je lastigste noten (lezen), 20 goed. */
function enterWeak() {
  const weak = weakest(S.ctx.session.stats, { n: 6 }).map(w => w.key);
  $('pTitle').textContent = t('Oefenen: lastige noten');
  $('timerBox').hidden = true;
  $('oefenBox').hidden = false; $('oefenDone').hidden = true; $('oefenLes').hidden = true;
  if (!weak.length) {
    S.override = null; S.mode = 'name';
    $('oefenHint').textContent = t('Er springen nog geen noten uit. Oefen eerst wat in Benoemen, Note Rush of de dagtraining; daarna weet de app wat lastig is.');
    $('oefenFill').style.width = '0%'; $('oefenTxt').textContent = '';
  } else {
    const signs = weak.some(k => /[#b]$/.test(k));
    S.override = { id: 'lastig', mode: 'name', weak, goal: 20, piano: signs || S.ctx.session.settings.nameInput === 'piano', ranges: [['t', 28, 38]], done: false,
      hint: t('Je lastigste noten: {x}. Bij een fout zie je een hint vanaf de ankernoot.', { x: weak.map(keyLabel).join(', ') }) };
    S.count = 0; S.mode = 'name';
    $('oefenHint').textContent = S.override.hint;
    oefenHit(0);
  }
  N.note = null; P.line = []; buildKeys();
  showBlock('name'); tip('name');
  activity();
}

/** De tip over ankernoten alleen waar je noten leest (niet bij Gehoor, niet in de kinderstand). */
const tip = block => { $('anchorTip').hidden = block === 'ear' || block === 'rhythm' || !!S.ctx.session.settings.kid; };

/** @type {import('../../app/feature.js').Feature} */
export default {
  id: 'practice',
  views: ['vPractice'],
  match: h => h in FREE || h === 'lastig' || lessonId(h) !== null,
  setup(ctx) {
    S.ctx = ctx;
    setupPlay(); setupName(); setupEar(); setupTraining(); setupRhythm();
    ctx.events.on('settings', applySettings);
    ctx.events.on('sensitivity', v => P.listener?.setSensitivity(v));
    applySettings();
    setMicUi();
    // Naar de achtergrond: microfoon netjes vrijgeven (iOS laat hem anders half werkend achter).
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopMic(); else ctx.sound.reset?.(); });
    // Vrij oefenen: we tellen seconden zolang je de afgelopen 20 s actief was. (De dagtraining telt via de timer.)
    setInterval(() => {
      if (!S.active || S.mode === 'training' || document.hidden) return;
      if (Date.now() - S.lastActive > 20000) return;
      ctx.session.inc(S.mode);
      if (Date.now() % 10000 < 1000) ctx.session.persist();
    }, 1000);
  },
  enter(h) {
    halt(h);
    S.active = true;
    keepAwake(S.ctx.session.settings.awake !== false);
    const id = lessonId(h);
    if (id !== null) {
      const p = PRACTICE[id];
      S.override = { ...p, id, done: false }; S.count = 0;
      S.mode = p.mode;
      $('pTitle').textContent = t('Oefenen: {x}', { x: titleOf(id) });
      $('timerBox').hidden = true;
      $('oefenBox').hidden = false; $('oefenDone').hidden = true; $('oefenHint').textContent = p.hint;
      $('oefenLes').href = '#les-' + id; $('oefenLes').hidden = false;
      N.note = null; P.line = []; buildKeys();
      showBlock(p.mode); tip(p.mode);
      if (p.mode === 'play') setPlayMode('line');
      oefenHit(0); activity();
      return;
    }
    if (h === 'lastig') return enterWeak();
    S.mode = FREE[h];
    $('pTitle').textContent = t(S.mode === 'training' ? 'Dagtraining' : LABEL[S.mode]);
    $('timerBox').hidden = S.mode !== 'training';
    if (S.mode === 'training') { restoreTraining(); setBlock(st.block); } else showBlock(S.mode);
    tip(S.mode);
    checkConcept();
    renderPlayInfo();
    activity();
  },
  leave(next) { halt(next); S.active = false; keepAwake(false); }
};
