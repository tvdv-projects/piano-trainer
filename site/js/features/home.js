// Feature: beginscherm met dashboard (reeks, minuten, nauwkeurigheid, leerpad, 14-dagengrafiek) en de
// kaart "Volgende stap" die de juiste les of oefening voorstelt.
import { $ } from '../ui/dom.js?v=35';
import { secs, lastDays } from '../core/util.js?v=35';
import { minutes, streak, weekSummary } from '../core/stats.js?v=35';
import { PRACTICE } from '../core/practice.js?v=35';
import { titleOf } from '../core/lessons.js?v=35';
import { nextLesson, lessonToPractice, pathProgress } from '../core/progress.js?v=35';
import { renderWeakCard } from './notes.js?v=35';
import { t } from '../core/i18n.js?v=35';

let session;

function renderToday() {
  const data = session.data, step = nextLesson(data), todayMin = minutes(data.days[session.today]);
  const toPractice = lessonToPractice(data);
  let html;
  if (toPractice !== undefined) {
    html = `<div class="today lesson"><span class="tl">${t('Volgende stap')}</span><b>${t('Oefen: {x}', { x: titleOf(toPractice) })}</b><span>${t('Korte oefening bij de les van net ({n} noten)', { n: PRACTICE[toPractice].goal })}</span>
      <div class="tbtns"><a class="btn primary" href="#oefen-${toPractice}">${t('Oefenen')}</a><a class="btn" href="#les-${toPractice}">${t('Les opnieuw')}</a></div></div>`;
  } else if (step) {
    html = `<a class="today lesson" href="#les-${step.id}"><span class="tl">${t('Volgende stap')}</span><b>${t('Les: {x}', { x: titleOf(step.id) })}</b><span>${t('Korte uitleg van 1 à 2 minuten')}</span></a>`;
  } else if (todayMin < 15) {
    html = `<a class="today" href="#training"><span class="tl">${t('Vandaag')}</span><b>${t('Doe je dagtraining')}</b><span>${todayMin ? t('Nog {n} minuten te gaan', { n: 15 - todayMin }) : t('15 minuten: Note Rush, spelen en benoemen')}</span></a>`;
  } else {
    html = `<div class="today done"><span class="tl">${t('Vandaag')}</span><b>${t('Goed gedaan, je hebt vandaag geoefend!')}</b><span>${t('Zin in meer? Probeer Gehoor of een liedje bij Spelen.')}</span></div>`;
  }
  $('today').innerHTML = html;
}

function renderPath() {
  const data = session.data, { total, seen, done } = pathProgress(data);
  $('dPathSeen').style.width = (seen / total * 100) + '%';
  $('dPathDone').style.width = (done / total * 100) + '%';
  $('dPathTxt').textContent = t('{done} van {total} lessen afgerond', { done, total }) + (seen > done ? ' · ' + t('{n} nog oefenen', { n: seen - done }) : '');
  const nx = nextLesson(data);
  $('dPathNext').textContent = nx ? t('Volgende les: {x}', { x: titleOf(nx.id) }) : (done === total ? t('Alle lessen klaar!') : '');
}

function renderDash() {
  const days = session.data.days, today = session.today;
  renderToday();
  renderWeakCard($('weakCard'), session.stats);
  renderPath();
  const k14 = lastDays(14);
  const GOAL = 15, max = Math.max(20, ...k14.map(k => minutes(days[k])));
  $('bars').style.setProperty('--goal', (GOAL / max * 100) + '%');
  $('bars').innerHTML = k14.map(k => {
    const m = minutes(days[k]);
    return `<i class="${m >= 10 ? 'on' : ''} ${k === today ? 'today' : ''}" style="height:${Math.max(6, m / max * 100)}%" title="${k}: ${m} min"></i>`;
  }).join('');
  $('dStreak').textContent = streak(days);
  $('dToday').textContent = minutes(days[today]);
  const w = weekSummary(days);
  $('dWeek').textContent = w.minutes;
  $('dAcc').textContent = w.accuracy === null ? '–' : w.accuracy + '%';
  $('dEar').textContent = w.earAccuracy === null ? '–' : w.earAccuracy + '%';
  $('dSpeed').textContent = w.avgNoteMs === null ? '–' : secs(w.avgNoteMs);
}

/** @type {import('../app/feature.js').Feature} */
export default {
  id: 'home',
  views: ['vHome'],
  setup(ctx) { session = ctx.session; ctx.events.on('data', () => { if (!$('vHome').hidden) renderDash(); }); },
  enter() { renderDash(); }
};
