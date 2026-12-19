// Notenbalk als SVG. viewBox "0 24 300 128": balk van x 8 tot 292, noten tussen x 66 en 280.
import { CLEFS } from '../core/clefs.js?v=25';
import { NAMES } from '../core/note.js?v=25';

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
