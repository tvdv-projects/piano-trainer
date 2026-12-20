// Feature: beginscherm met dashboard (reeks, minuten, nauwkeurigheid, leerpad, 14-dagengrafiek) en de
// kaart "Volgende stap" die de juiste les of oefening voorstelt.
import { $ } from '../ui/dom.js?v=34';
import { secs, lastDays } from '../core/util.js?v=34';
import { minutes, streak, weekSummary } from '../core/stats.js?v=34';
import { PRACTICE } from '../core/practice.js?v=34';
import { titleOf } from '../core/lessons.js?v=34';
import { nextLesson, lessonToPractice, pathProgress } from '../core/progress.js?v=34';
import { renderWeakCard } from './notes.js?v=34';

let session;

function renderToday() {
  const data = session.data, step = nextLesson(data), todayMin = minutes(data.days[session.today]);
  const toPractice = lessonToPractice(data);
  let html;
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

function renderPath() {
  const data = session.data, { total, seen, done } = pathProgress(data);
  $('dPathSeen').style.width = (seen / total * 100) + '%';
  $('dPathDone').style.width = (done / total * 100) + '%';
  $('dPathTxt').textContent = `${done} van ${total} lessen afgerond` + (seen > done ? ` · ${seen - done} nog oefenen` : '');
  const nx = nextLesson(data);
  $('dPathNext').textContent = nx ? 'Volgende les: ' + titleOf(nx.id) : (done === total ? 'Deel 1 helemaal klaar!' : '');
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
