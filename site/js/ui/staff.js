// Notenbalk als SVG. viewBox "0 24 300 128": balk van x 8 tot 292, noten tussen x 66 en 280.
import { CLEFS } from '../core/clefs.js?v=35';
import { tok, tokName } from '../core/note.js?v=35';
import { getLang } from '../core/i18n.js?v=35';

// Onderste lijn: E4 (30) in de vioolsleutel, G2 (18) in de bassleutel.
const BOTTOM = { t: 30, b: 18 };

// Gekleurde noten (instelling): elke notennaam een vaste kleur.
export const NOTE_COLORS = ['#e5484d', '#f5862b', '#e2b100', '#30a46c', '#2f7cf6', '#8e4ec6', '#e93d82'];
let colorNotes = false;
export function setNoteColors(on) { colorNotes = !!on; }

// Tekent een notenbalk met sleutel en noten (kwartnoten met stok).
// current = index van de noot die nu aan de beurt is, done = laatste goed gespeelde noot.
// Extra (voor de uitleg): noClef, lineHL (lijnen 0–4 van onder), spaceHL (ruimtes 0–3), names (tekst per noot).
// Noten mogen een teken hebben ('31#', '34b', '31n'; zie core/note.js). key = voortekening, bijv. ['38#'] voor G-groot.
// keyHL = voortekening oplichten.

// Kruis, mol of herstellingsteken als SVG-pad, gecentreerd op (x, y).
export function accidental(sign, x, y, col) {
  if (sign === '#') return `<g stroke="${col}" fill="none"><line x1="${x - 2.2}" x2="${x - 2.2}" y1="${y - 10}" y2="${y + 11}" stroke-width="1.3"/><line x1="${x + 2.2}" x2="${x + 2.2}" y1="${y - 11}" y2="${y + 10}" stroke-width="1.3"/><line x1="${x - 5}" x2="${x + 5}" y1="${y - 2}" y2="${y - 5}" stroke-width="3"/><line x1="${x - 5}" x2="${x + 5}" y1="${y + 5}" y2="${y + 2}" stroke-width="3"/></g>`;
  if (sign === 'b') return `<path d="M${x - 3} ${y - 15} L${x - 3} ${y + 5} C${x + 2} ${y + 1} ${x + 6} ${y - 2} ${x + 4} ${y - 5} C${x + 2} ${y - 8} ${x - 1} ${y - 4} ${x - 3} ${y - 2}" stroke="${col}" stroke-width="1.6" fill="none"/>`;
  if (sign === 'n') return `<g stroke="${col}" fill="none"><line x1="${x - 3}" x2="${x - 3}" y1="${y - 11}" y2="${y + 4}" stroke-width="1.3"/><line x1="${x + 3}" x2="${x + 3}" y1="${y - 4}" y2="${y + 11}" stroke-width="1.3"/><line x1="${x - 3}" x2="${x + 3}" y1="${y - 2}" y2="${y - 4}" stroke-width="2.6"/><line x1="${x - 3}" x2="${x + 3}" y1="${y + 4}" y2="${y + 2}" stroke-width="2.6"/></g>`;
  return '';
}

export function drawStaff(svg, notes, clef, { labels = false, current = -1, done = -1, noClef = false, lineHL = [], spaceHL = [], names = null, key = [], keyHL = false, colors = null } = {}) {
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
  // Voortekening direct na de sleutel.
  let left = noClef ? 40 : 66;
  if (key.length) {
    key.forEach((t, i) => { const k = tok(t); s += accidental(k.sign, (noClef ? 22 : 50) + i * 10, by - 5 * (k.idx - base), keyHL ? 'var(--acc)' : ink); });
    left += key.length * 10 + 4;
  }
  const n = notes.length, right = 280;
  const sp = n > 1 ? Math.min(40, (right - left) / (n - 1)) : 0;
  const x0 = n > 1 ? (left + right) / 2 - sp * (n - 1) / 2 : (left + right) / 2;
  const middle = base + 4; // middelste lijn
  notes.forEach((t, i) => {
    const { idx, sign } = tok(t);
    const x = x0 + i * sp + (sign ? 4 : 0), y = by - 5 * (idx - base);
    // Hulplijnen onder en boven de balk.
    for (let l = base - 2; l >= idx; l -= 2) { const ly = by - 5 * (l - base); s += `<line x1="${x - 12}" x2="${x + 12}" y1="${ly}" y2="${ly}" stroke="${ink}" stroke-width="1.2"/>`; }
    for (let l = base + 10; l <= idx; l += 2) { const ly = by - 5 * (l - base); s += `<line x1="${x - 12}" x2="${x + 12}" y1="${ly}" y2="${ly}" stroke="${ink}" stroke-width="1.2"/>`; }
    const col = i === current ? 'var(--acc)' : (i <= done ? 'var(--ok)' : (colors && colors[i]) || (colorNotes ? NOTE_COLORS[idx % 7] : ink));
    const up = idx < middle;
    const sx = up ? x + 6.4 : x - 6.4;
    s += `<line x1="${sx}" x2="${sx}" y1="${y + (up ? -1 : 1)}" y2="${y + (up ? -34 : 34)}" stroke="${col}" stroke-width="1.4"/>`;
    s += `<ellipse cx="${x}" cy="${y}" rx="7.2" ry="5.2" fill="${col}" transform="rotate(-20 ${x} ${y})"/>`;
    if (sign) s += accidental(sign, x - 16, y, col);
    if (i === current) s += `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="var(--acc)" stroke-opacity=".35" stroke-width="2"/>`;
    const txt = names ? names[i] : (labels ? tokName(t) : '');
    if (txt) s += `<text x="${x}" y="146" text-anchor="middle" font-size="15" font-weight="700" fill="${colors && colors[i] ? colors[i] : 'var(--acc)'}">${txt}</text>`;
  });
  svg.innerHTML = s;
}

// ---------- Ritme ----------
// Tekent een ritme (zie core/rhythm.js) met maatsoort, maatstrepen, notenwaardes, rusten, puntjes en boogjes.
// opts: clef, time [boven, onder], counts (tellen eronder), current (index), colors (per index een kleur of null),
//       noClef. items komen uit layout(parseRhythm(...)).
export function drawRhythm(svg, items, { clef = 't', time = [4, 4], counts = false, current = -1, colors = null, noClef = false, showTime = true } = {}) {
  const base = BOTTOM[clef], by = 100, ink = 'var(--staff-ink)';
  let s = '';
  for (let i = 0; i < 5; i++) s += `<line x1="8" x2="292" y1="${by - i * 10}" y2="${by - i * 10}" stroke="${ink}" stroke-width="1"/>`;
  s += `<line x1="8" x2="8" y1="60" y2="100" stroke="${ink}" stroke-width="1.2"/>`;
  let left = 14;
  if (!noClef) {
    const c = CLEFS[clef], ch = clef === 't' ? 74 : 34, ct = clef === 't' ? 38 : 59;
    s += `<path d="${c.d}" fill="${ink}" transform="translate(14 ${ct}) scale(${ch / 1000})"/>`;
    left = 46;
  }
  if (showTime) {
    s += `<text x="${left + 8}" y="79" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="23" fill="${ink}">${time[0]}</text>`;
    s += `<text x="${left + 8}" y="99" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="23" fill="${ink}">${time[1]}</text>`;
    left += 22;
  }
  const right = 284, bars = items.filter(it => it.barAfter).length;
  // Ruimte per noot groeit met de lengte, maar niet evenredig (anders worden achtsten te krap).
  const w = items.map(it => 0.8 + 0.5 * it.d);
  const unit = (right - left - bars * 8) / w.reduce((a, b) => a + b, 0);
  let x = left;
  const barX = [];
  const pos = items.map((it, i) => { const px = x + Math.min(14, w[i] * unit / 2); x += w[i] * unit; barX[i] = x + 2; if (it.barAfter) x += 8; return px; });
  const middle = base + 4, yOf = idx => by - 5 * (idx - base);
  const col = i => i === current ? 'var(--acc)' : (colors && colors[i]) || ink;
  // Welke achtsten aan elkaar vastzitten (balk): twee achtsten binnen dezelfde tel.
  const beamed = new Set(), pairStart = new Set();
  items.forEach((it, i) => {
    const nx = items[i + 1];
    if (it.kind === 'e' && !it.rest && !it.dot && nx && nx.kind === 'e' && !nx.rest && !nx.dot && Number.isInteger(it.start) && !beamed.has(i)) { beamed.add(i); beamed.add(i + 1); pairStart.add(i); }
  });
  items.forEach((it, i) => {
    const px = pos[i], c = col(i);
    if (it.rest) {
      const r = { w: `<rect x="${px - 6}" y="70" width="12" height="5" fill="${c}"/>`,
        h: `<rect x="${px - 6}" y="75" width="12" height="5" fill="${c}"/>`,
        q: `<path d="M${px - 3} 63 l6 8 l-5 6 l6 8 c-6 -3 -9 2 -4 7 c-8 -4 -7 -11 0 -9 l-6 -7 l5 -6 z" fill="${c}"/>`,
        e: `<circle cx="${px - 3}" cy="75" r="2.6" fill="${c}"/><path d="M${px - 3} 77 q4 1 7 -3 l-6 18" stroke="${c}" stroke-width="1.6" fill="none"/>` }[it.kind];
      s += r;
    } else {
      const y = yOf(it.idx), up = it.idx < middle, sx = up ? px + 6.4 : px - 6.4, tip = up ? y - 34 : y + 34;
      for (let l = base - 2; l >= it.idx; l -= 2) s += `<line x1="${px - 12}" x2="${px + 12}" y1="${yOf(l)}" y2="${yOf(l)}" stroke="${ink}" stroke-width="1.2"/>`;
      for (let l = base + 10; l <= it.idx; l += 2) s += `<line x1="${px - 12}" x2="${px + 12}" y1="${yOf(l)}" y2="${yOf(l)}" stroke="${ink}" stroke-width="1.2"/>`;
      const hollow = it.kind === 'w' || it.kind === 'h';
      s += hollow
        ? `<ellipse cx="${px}" cy="${y}" rx="${it.kind === 'w' ? 8.2 : 7}" ry="5" fill="none" stroke="${c}" stroke-width="2" transform="rotate(-20 ${px} ${y})"/>`
        : `<ellipse cx="${px}" cy="${y}" rx="7.2" ry="5.2" fill="${c}" transform="rotate(-20 ${px} ${y})"/>`;
      if (it.kind !== 'w') s += `<line x1="${sx}" x2="${sx}" y1="${y + (up ? -1 : 1)}" y2="${tip}" stroke="${c}" stroke-width="1.4"/>`;
      if (it.kind === 'e' && !beamed.has(i)) s += `<path d="M${sx} ${tip} c1 ${up ? 7 : -7} 10 ${up ? 9 : -9} 7 ${up ? 19 : -19}" stroke="${c}" stroke-width="1.8" fill="none"/>`;
      if (pairStart.has(i)) {
        const nx = pos[i + 1] + (up ? 6.4 : -6.4);
        s += `<line x1="${sx}" x2="${nx}" y1="${tip + (up ? 2 : -2)}" y2="${tip + (up ? 2 : -2)}" stroke="${c}" stroke-width="5"/>`;
      }
      if (it.dot) s += `<circle cx="${px + 12}" cy="${(it.idx - base) % 2 === 0 ? y - 5 : y}" r="2" fill="${c}"/>`;
      if (it.tie && items[i + 1] && !items[i + 1].rest) {
        const x2 = pos[i + 1], ty = up ? y + 8 : y - 8, bend = up ? 8 : -8;
        s += `<path d="M${px + 5} ${ty} Q${(px + x2) / 2} ${ty + bend} ${x2 - 5} ${ty}" stroke="${ink}" stroke-width="1.6" fill="none"/>`;
      }
    }
    if (i === current) s += `<circle cx="${px}" cy="${it.rest ? 80 : yOf(it.idx)}" r="14" fill="none" stroke="var(--acc)" stroke-opacity=".35" stroke-width="2"/>`;
    if (counts) {
      const lbl = Number.isInteger(it.start % time[0]) ? String(it.start % time[0] + 1) : (getLang() === 'en' ? '&' : 'en'); // tel ‘en’ / ‘and’
      s += `<text x="${px}" y="146" text-anchor="middle" font-size="15" font-weight="700" fill="${it.rest ? 'var(--staff-ink)' : 'var(--acc)'}" opacity="${it.rest ? 0.45 : 1}">${lbl}</text>`;
    }
    if (it.barAfter) {
      const bx = barX[i];
      const last = i === items.length - 1;
      s += last ? `<line x1="287" x2="287" y1="60" y2="100" stroke="${ink}" stroke-width="1.2"/><line x1="291" x2="291" y1="60" y2="100" stroke="${ink}" stroke-width="3.5"/>`
        : `<line x1="${bx}" x2="${bx}" y1="60" y2="100" stroke="${ink}" stroke-width="1.2"/>`;
    }
  });
  if (!items.length || !items[items.length - 1].barAfter) s += `<line x1="292" x2="292" y1="60" y2="100" stroke="${ink}" stroke-width="1.2"/>`;
  svg.innerHTML = s;
}
