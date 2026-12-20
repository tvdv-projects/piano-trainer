// Feature: slimme herhaling zichtbaar maken. Het overzicht ‘Mijn noten’ (#noten) en de kaart ‘Lastige noten’
// op het beginscherm. De logica (oordeel, lastigste noten, opfrisser) staat in core/notestats.js.
import { $ } from '../ui/dom.js?v=34';
import { drawStaff } from '../ui/staff.js?v=34';
import { secs } from '../core/util.js?v=34';
import { tok } from '../core/note.js?v=34';
import { titleOf } from '../core/lessons.js?v=34';
import { judge, typicalMs, weakest, weakGroup, keyLabel, parseKey, accuracy, topConfusion, MIN_SEEN } from '../core/notestats.js?v=34';

const COLOR = { lastig: 'var(--bad)', wankel: 'var(--warn)', sterk: 'var(--ok)', nieuw: 'var(--mute)' };
const LEVEL = { lastig: 'lastig', wankel: 'wankel', sterk: 'gaat goed', nieuw: 'nog te weinig gezien' };
let session;

/** Kaart op het beginscherm. Toont pas iets als er genoeg geoefend is. */
export function renderWeakCard(el, stats) {
  const seen = Object.entries(stats).filter(([k, e]) => !k.startsWith('g:') && e.seen >= MIN_SEEN).length;
  const weak = weakest(stats), group = weakGroup(stats);
  el.hidden = false;
  if (seen < 4) {
    el.innerHTML = `<span class="tl">Lastige noten</span><b>${Object.keys(stats).length ? 'Nog even oefenen' : 'Nog niets gemeten'}</b><p>Oefen in Benoemen, Note Rush, Spelen of de dagtraining. Elke noot telt mee vanaf ${MIN_SEEN} keer; daarna zie je hier welke noten nog lastig zijn.</p><div class="tbtns"><a class="btn" href="#noten">Mijn noten</a></div>`;
    return;
  }
  if (!weak.length) {
    el.innerHTML = `<span class="tl">Lastige noten</span><b>Alle noten gaan goed</b><p>Geen enkele noot springt eruit. Mooi!</p><div class="tbtns"><a class="btn" href="#noten">Mijn noten</a></div>`;
    return;
  }
  const conf = weak.map(w => ({ w, c: topConfusion(stats[w.key]) })).find(x => x.c);
  el.innerHTML = `<span class="tl">Lastige noten</span>
    <div class="chips">${weak.map(w => `<span class="chip ${w.level}"><i></i>${keyLabel(w.key)}</span>`).join('')}</div>
    ${conf ? `<p>${keyLabel(conf.w.key)} zie je vaak aan voor ${conf.c}.</p>` : ''}
    ${group ? `<p>Opfrisser: <a href="#les-${group.lesson}">${titleOf(group.lesson)}</a> (${group.name.toLowerCase()} gaan nog wankel)</p>` : ''}
    <div class="tbtns"><a class="btn primary" href="#lastig">Oefen ze</a><a class="btn" href="#noten">Mijn noten</a></div>`;
}

/** Notenbalk met de geoefende noten van één sleutel, gekleurd per oordeel (max. 10 per balk). */
function staffCard(title, clef, entries, ref) {
  if (!entries.length) return '';
  const sorted = entries.sort((a, b) => tok(a.t).idx - tok(b.t).idx || String(a.t).localeCompare(String(b.t)));
  let html = `<div class="card"><h3>${title}</h3>`;
  for (let i = 0; i < sorted.length; i += 10) {
    const part = sorted.slice(i, i + 10);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 24 300 128');
    drawStaff(svg, part.map(x => x.t), clef, { names: part.map(x => keyLabel(clef + ':' + x.t).replace(' (bas)', '')), colors: part.map(x => COLOR[judge(x.e, ref).level]) });
    html += svg.outerHTML;
  }
  return html + '</div>';
}

function row(key, e, ref) {
  const j = judge(e, ref), c = topConfusion(e);
  const bits = [LEVEL[j.level], `${e.seen}× gezien`];
  if (e.ms) bits.push(secs(e.ms) + ' gemiddeld');
  if (c) bits.push('vaak ' + c + ' gezegd');
  return `<div class="nrow"><i class="lv ${j.level}"></i><span><b>${keyLabel(key)}</b><small>${bits.join(' · ')}</small></span><span class="pct">${Math.round(accuracy(e) * 100)}%</span></div>`;
}

function renderNotes() {
  const stats = session.stats, ref = typicalMs(stats), refEar = typicalMs(stats, true);
  const read = Object.entries(stats).filter(([k]) => !k.startsWith('g:'));
  const ear = Object.entries(stats).filter(([k]) => k.startsWith('g:')).sort((a, b) => +a[0].slice(2) - +b[0].slice(2));
  if (!read.length && !ear.length) {
    $('notesBody').innerHTML = `<p class="empty">Nog niets geoefend. Doe een rondje Benoemen, Note Rush of Gehoor: daarna zie je hier per noot hoe het gaat.</p>`;
    return;
  }
  const by = c => read.filter(([k]) => parseKey(k).clef === c).map(([k, e]) => ({ t: parseKey(k).t, e }));
  const weak = weakest(stats, { n: 8 }), group = weakGroup(stats);
  $('notesBody').innerHTML = `
    <div class="legend"><span><i class="lv sterk"></i>gaat goed</span><span><i class="lv wankel"></i>wankel</span><span><i class="lv lastig"></i>lastig</span><span><i class="lv nieuw"></i>minder dan ${MIN_SEEN}×</span></div>
    ${staffCard('Vioolsleutel', 't', by('t'), ref)}
    ${staffCard('Bassleutel', 'b', by('b'), ref)}
    <h2 class="gtitle">Om op te letten</h2>
    <div class="group">${weak.length ? weak.map(w => row(w.key, stats[w.key], ref)).join('') : `<div class="nrow"><i class="lv sterk"></i><span><b>Niets bijzonders</b><small>Geen noot springt eruit.</small></span><span></span></div>`}</div>
    ${weak.length ? `<p style="margin:12px 0"><a class="btn primary" href="#lastig">Oefen mijn lastige noten</a></p>` : ''}
    ${group ? `<p class="empty">Opfrisser: <a href="#les-${group.lesson}">${titleOf(group.lesson)}</a>. ${group.name} gaan samen nog wankel.</p>` : ''}
    ${ear.length ? `<h2 class="gtitle">Gehoor</h2><div class="group">${ear.map(([k, e]) => row(k, e, refEar)).join('')}</div>` : ''}
    <p class="empty" style="margin-top:12px">Een noot telt mee vanaf ${MIN_SEEN} keer. Het oordeel kijkt naar je laatste 10 keer en naar je tempo. Fouten via de microfoon tellen half, want het kan ook aan de herkenning liggen.</p>`;
}

/** @type {import('../app/feature.js').Feature} */
export default {
  id: 'notes',
  views: ['vNotes'],
  match: h => h === 'noten',
  setup(ctx) { session = ctx.session; },
  enter() { renderNotes(); }
};

