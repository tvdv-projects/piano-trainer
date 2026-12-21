// Controle van de Engelse vertaling. Zoekt alle teksten die vertaald moeten worden en meldt wat ontbreekt:
//  - vaste teksten en attributen (aria-label, placeholder, title) in site/index.html;
//  - teksten in t('…')-aanroepen in site/js (ook beide kanten van een ? :);
//  - lessen, delen, oefenhints en liedjes (i18n/lessons.en.js moet even veel scènes hebben).
// Gebruik: node tools/i18n-check.mjs        (exitcode 1 als er iets ontbreekt)
//          node tools/i18n-check.mjs --list (toon ook alle ontbrekende sleutels als JSON)
import fs from 'fs';
import path from 'path';
import EN from '../site/js/i18n/en.js';
import { LESSONS_EN, PARTS_EN, HINTS_EN, SONGS_EN, INDIRECT } from '../site/js/i18n/lessons.en.js';
import { LESSONS, PARTS } from '../site/js/core/lessons.js';
import { PRACTICE } from '../site/js/core/practice.js';
import { SONGS } from '../site/js/core/songs.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const norm = s => s.replace(/\s+/g, ' ').trim();
const missing = new Set(), problems = [];

// 1. HTML: tekst tussen tags en de attributen, zonder script/style/svg-defs.
const html = fs.readFileSync(path.join(root, 'site/index.html'), 'utf8')
  .replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '');
for (const m of html.matchAll(/>([^<]+)</g)) {
  const s = norm(m[1].replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&'));
  if (/[a-zà-ÿ]{2}/i.test(s) && !(s in EN) && !/^(Note Rush|Piano|Android|iPhone \/ iPad|English|Nederlands|Taal · Language|Pianotraining)$/.test(s)) missing.add(s);
}
for (const m of html.matchAll(/(?:aria-label|placeholder|title)="([^"]+)"/g)) { const s = norm(m[1]); if (/[a-z]{2}/i.test(s) && !(s in EN)) missing.add(s); }

// 2. JS: t('…') en t(x ? '…' : '…').
const walk = d => fs.readdirSync(d).flatMap(f => { const p = path.join(d, f); return fs.statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of walk(path.join(root, 'site/js')).filter(f => f.endsWith('.js') && !f.includes('/i18n/'))) {
  const src = fs.readFileSync(f, 'utf8');
  for (let i = src.indexOf('t('); i >= 0; i = src.indexOf('t(', i + 2)) {
    if (/[\w.$]/.test(src[i - 1] || '')) continue;         // alleen de losse functie t( of tr(
    let depth = 0, j = i + 1, str = null;
    for (; j < src.length; j++) {
      const c = src[j];
      if (str) { if (c === '\\') j++; else if (c === str) str = null; continue; }
      if (c === "'" || c === '`') str = c;
      else if (c === '(') depth++;
      else if (c === ')' && --depth === 0) break;
      else if (c === '{' && depth === 1) break;           // vars-object: daarna geen sleutels meer
    }
    const call = src.slice(i + 2, j);
    for (const m of call.matchAll(/'((?:[^'\\]|\\.)*)'/g)) { const s = m[1].replace(/\\'/g, "'"); if (s && !(s in EN) && /[a-zé]/i.test(s)) missing.add(s); }
  }
  // tr( in core/notestats.js
  for (const m of src.matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)) if (!(m[1] in EN)) missing.add(m[1]);
}
// Teksten die via een variabele worden vertaald (labels, namen van ankernoten, …).
INDIRECT.forEach(s => { if (!(s in EN)) missing.add(s); });

// 3. Lesinhoud.
for (const l of LESSONS) {
  const e = LESSONS_EN[l.id];
  if (!e) { problems.push(`les ${l.id}: geen Engelse versie`); continue; }
  if (e.scenes.length !== l.scenes.length) problems.push(`les ${l.id}: ${l.scenes.length} scènes, Engels ${e.scenes.length}`);
  if (PRACTICE[l.id] && !HINTS_EN[l.id]) problems.push(`les ${l.id}: oefenhint ontbreekt`);
}
PARTS.forEach((p, i) => { if (!PARTS_EN[i]) problems.push(`deel ${i + 1}: titel ontbreekt`); });
SONGS.forEach(s => { if (!SONGS_EN.titles[s.id] && /[a-z] [a-z]/.test(s.title) && !/^[\x00-\x7F]+$/.test(s.title)) problems.push(`liedje ${s.id}: titel`); if (!SONGS_EN.groups[s.group]) problems.push(`liedjesgroep ${s.group}`); });

if (missing.size) console.log(`Ontbrekend in i18n/en.js (${missing.size}):\n` + [...missing].map(s => '  ' + s).join('\n'));
if (problems.length) console.log('Lessen en data:\n' + problems.map(s => '  ' + s).join('\n'));
if (process.argv.includes('--list')) console.log(JSON.stringify([...missing], null, 1));
if (!missing.size && !problems.length) console.log('Vertaling compleet: ' + Object.keys(EN).length + ' teksten, ' + LESSONS.length + ' lessen.');
process.exit(missing.size || problems.length ? 1 : 0);
