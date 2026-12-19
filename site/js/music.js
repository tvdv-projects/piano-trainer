import { CLEFS } from './clefs.js?v=22';

// Noten als diatonische index: C4 (middelste C) = 28, D4 = 29, ... B4 = 34, C5 = 35.
// index % 7 geeft de notennaam: 0 = C, 1 = D, ... 6 = B.
export const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

// Bereiken per fase: [sleutel, laagste, hoogste]. 't' = vioolsleutel, 'b' = bassleutel.
export const PHASES = {
  '1': [['t', 28, 32]],
  '2': [['t', 28, 35]],
  '3': [['b', 18, 28]],
  '4': [['t', 28, 35], ['b', 18, 28]]
};
export const KID_RANGE = [['t', 28, 32]];

// Liedjes: noten (diatonische index) en duur in tellen (kwartnoot = 1). Alles traditioneel of vrij van rechten,
// omgezet naar de witte toetsen. De duur wordt nu gebruikt bij afspelen; later ook voor de notatie (hele/halve noten).
// C4 = 28, D4 = 29, E4 = 30, F4 = 31, G4 = 32, A4 = 33, B4 = 34, C5 = 35, D5 = 36, E5 = 37, F5 = 38, G5 = 39.
export const SONGS = [
  { id: 'ode', title: 'Ode an die Freude (Beethoven)', group: 'Klassiek',
    notes: [30,30,31,32, 32,31,30,29, 28,28,29,30, 30,29,29, 30,30,31,32, 32,31,30,29, 28,28,29,30, 29,28,28],
    dur:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1.5,.5,2, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1.5,.5,2] },
  { id: 'morgen', title: 'Morgenstemming (Grieg)', group: 'Klassiek',
    notes: [32,30,29,28,29,30, 32,30,29,28,29,30, 29,30,32,30,32,33, 30,33,32,30,29,28],
    dur:   [1,.5,.5,.5,.5,1.5, 1,.5,.5,.5,.5,1.5, .5,.5,.5,.5,.5,.5, .5,.5,.5,.5,.5,1.5] },
  { id: 'brahms', title: 'Wiegenlied (Brahms)', group: 'Klassiek',
    notes: [30,30,32, 30,30,32, 30,32,35,34,33,33,32, 29,30,31,29, 29,30,31, 29,31,34,33,32,34,35],
    dur:   [.5,.5,2, .5,.5,2, .5,.5,1,1.5,.5,1,1, .5,.5,1,1, .5,.5,2, .5,.5,.5,.5,1,1,2] },
  { id: 'largo', title: 'Largo uit de Nieuwe Wereld (Dvořák)', group: 'Klassiek',
    notes: [30,32,32, 30,29,28, 29,30,32,30,29, 30,32,32, 30,29,28, 29,30,29,28,28],
    dur:   [1.5,.5,2, 1.5,.5,2, 1,1,1,1,4, 1.5,.5,2, 1.5,.5,2, 1,1,1.5,.5,4] },
  { id: 'birthday', title: 'Happy Birthday', group: 'Feest',
    notes: [32,32,33,32,35,34, 32,32,33,32,36,35, 32,32,39,37,35,34,33, 38,38,37,35,36,35],
    dur:   [.75,.25,1,1,1,2, .75,.25,1,1,1,2, .75,.25,1,1,1,1,2, .75,.25,1,1,1,2] },
  { id: 'jingle', title: 'Jingle Bells (refrein)', group: 'Feest',
    notes: [30,30,30, 30,30,30, 30,32,28,29,30, 31,31,31,31, 31,30,30,30,30, 30,29,29,30,29,32],
    dur:   [1,1,2, 1,1,2, 1,1,1.5,.5,4, 1,1,1.5,.5, 1,1,1,.5,.5, 1,1,1,1, 2,2] },
  { id: 'kortjakje', title: 'Altijd is Kortjakje ziek', group: 'Kinderliedjes',
    notes: [28,28,32,32,33,33,32, 31,31,30,30,29,29,28, 32,32,31,31,30,30,29, 32,32,31,31,30,30,29, 28,28,32,32,33,33,32, 31,31,30,30,29,29,28],
    dur:   [1,1,1,1,1,1,2, 1,1,1,1,1,1,2, 1,1,1,1,1,1,2, 1,1,1,1,1,1,2, 1,1,1,1,1,1,2, 1,1,1,1,1,1,2] },
  { id: 'eendjes', title: 'Alle eendjes zwemmen in het water', group: 'Kinderliedjes',
    notes: [28,29,30,31,32,32, 33,33,33,33,32, 33,33,33,33,32, 31,31,31,31,30,30, 29,29,29,29,28],
    dur:   [1,1,1,1,2,2, 1,1,1,1,4, 1,1,1,1,4, 1,1,1,1,2,2, 1,1,1,1,4] },
  { id: 'jacob', title: 'Vader Jacob', group: 'Kinderliedjes',
    notes: [32,33,34,32, 32,33,34,32, 34,35,36, 34,35,36, 36,37,36,35,34,32, 36,37,36,35,34,32, 32,29,32, 32,29,32],
    dur:   [1,1,1,1, 1,1,1,1, 1,1,2, 1,1,2, .5,.5,.5,.5,1,1, .5,.5,.5,.5,1,1, 1,1,2, 1,1,2] },
  { id: 'mary', title: 'Mary had a little lamb', group: 'Kinderliedjes',
    notes: [30,29,28,29,30,30,30, 29,29,29, 30,32,32, 30,29,28,29,30,30,30,30, 29,29,30,29,28],
    dur:   [1,1,1,1,1,1,2, 1,1,2, 1,1,2, 1,1,1,1,1,1,1,1, 1,1,1,1,4] },
  { id: 'macdonald', title: 'Old MacDonald had a farm', group: 'Kinderliedjes',
    notes: [32,32,32,29,30,30,29, 34,34,33,33,32, 29,29,32,32,32,29,30,30,29, 34,34,33,33,32],
    dur:   [1,1,1,1,1,1,2, 1,1,1,1,3, .5,.5,1,1,1,1,1,1,2, 1,1,1,1,3] },
  { id: 'row', title: 'Row, row, row your boat', group: 'Kinderliedjes',
    notes: [28,28,28,29,30, 30,29,30,31,32, 35,35,35,32,32,32,30,30,30,28,28,28, 32,31,30,29,28],
    dur:   [1.5,1.5,1,.5,1.5, 1,.5,1,.5,3, .5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5,.5, 1,.5,1,.5,3] },
  { id: 'saints', title: 'When the Saints Go Marching In', group: 'Kinderliedjes',
    notes: [28,30,31,32, 28,30,31,32, 28,30,31,32,30,28,30,29, 30,30,29,28,28,30,32,32,31, 30,31,32,30,28,29,28],
    dur:   [1,1,1,4, 1,1,1,4, 1,1,1,2,2,2,2,4, 1,1,1,3,1,2,1,1,4, 1,1,2,2,2,2,4] }
];
export const ODE = SONGS[0].notes;

// Onderste lijn: E4 (30) in de vioolsleutel, G2 (18) in de bassleutel.
const BOTTOM = { t: 30, b: 18 };

// Gekleurde noten (instelling): elke notennaam een vaste kleur.
export const NOTE_COLORS = ['#e5484d', '#f5862b', '#e2b100', '#30a46c', '#2f7cf6', '#8e4ec6', '#e93d82'];
let colorNotes = false;
export function setNoteColors(on) { colorNotes = !!on; }

// Tekent een notenbalk met sleutel en noten (kwartnoten met stok).
// current = index van de noot die nu aan de beurt is, done = laatste goed gespeelde noot.
// Extra (voor de uitleg): noClef, lineHL (lijnen 0–4 van onder), spaceHL (ruimtes 0–3), names (tekst per noot).
export function drawStaff(svg, notes, clef, { labels = false, current = -1, done = -1, noClef = false, lineHL = [], spaceHL = [], names = null } = {}) {
  const base = BOTTOM[clef], by = 100;
  const ink = 'var(--staff-ink)';
  let s = '';
  spaceHL.forEach(k => { s += `<rect x="8" y="${by - k * 10 - 10}" width="284" height="10" fill="var(--acc)" opacity=".18"/>`; });
  for (let i = 0; i < 5; i++) {
    const y = by - i * 10, hl = lineHL.includes(i);
    s += `<line x1="8" x2="292" y1="${y}" y2="${y}" stroke="${hl ? 'var(--acc)' : ink}" stroke-width="${hl ? 2.4 : 1}"/>`;
  }
  s += `<line x1="8" x2="8" y1="60" y2="100" stroke="${ink}" stroke-width="1.2"/><line x1="292" x2="292" y1="60" y2="100" stroke="${ink}" stroke-width="1.2"/>`;
  if (!noClef) {
    const c = CLEFS[clef];
    const ch = clef === 't' ? 74 : 34, ct = clef === 't' ? 38 : 59;
    s += `<path d="${c.d}" fill="${ink}" transform="translate(14 ${ct}) scale(${ch / 1000})"/>`;
  }
  const n = notes.length;
  const left = noClef ? 40 : 66, right = 280;
  const sp = n > 1 ? Math.min(40, (right - left) / (n - 1)) : 0;
  const x0 = n > 1 ? (left + right) / 2 - sp * (n - 1) / 2 : (left + right) / 2;
  const middle = base + 4; // middelste lijn
  notes.forEach((idx, i) => {
    const x = x0 + i * sp, y = by - 5 * (idx - base);
    // Hulplijnen onder en boven de balk.
    for (let l = base - 2; l >= idx; l -= 2) { const ly = by - 5 * (l - base); s += `<line x1="${x - 12}" x2="${x + 12}" y1="${ly}" y2="${ly}" stroke="${ink}" stroke-width="1.2"/>`; }
    for (let l = base + 10; l <= idx; l += 2) { const ly = by - 5 * (l - base); s += `<line x1="${x - 12}" x2="${x + 12}" y1="${ly}" y2="${ly}" stroke="${ink}" stroke-width="1.2"/>`; }
    const col = i === current ? 'var(--acc)' : (i <= done ? 'var(--ok)' : (colorNotes ? NOTE_COLORS[idx % 7] : ink));
    const up = idx < middle;
    const sx = up ? x + 6.4 : x - 6.4;
    s += `<line x1="${sx}" x2="${sx}" y1="${y + (up ? -1 : 1)}" y2="${y + (up ? -34 : 34)}" stroke="${col}" stroke-width="1.4"/>`;
    s += `<ellipse cx="${x}" cy="${y}" rx="7.2" ry="5.2" fill="${col}" transform="rotate(-20 ${x} ${y})"/>`;
    if (i === current) s += `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="var(--acc)" stroke-opacity=".35" stroke-width="2"/>`;
    const txt = names ? names[i] : (labels ? NAMES[idx % 7] : '');
    if (txt) s += `<text x="${x}" y="146" text-anchor="middle" font-size="15" font-weight="700" fill="var(--acc)">${txt}</text>`;
  });
  svg.innerHTML = s;
}

export const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

// Een korte melodie die in kleine stapjes beweegt, binnen het bereik.
export function randomLine(lo, hi, length = 6) {
  let v = rand(lo, hi);
  const line = [];
  for (let i = 0; i < length; i++) {
    line.push(v);
    const step = [-2, -1, -1, 1, 1, 2][rand(0, 5)];
    v = Math.max(lo, Math.min(hi, v + step));
  }
  return line;
}
