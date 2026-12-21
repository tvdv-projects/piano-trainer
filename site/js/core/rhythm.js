// Ritme: notenwaardes, rusten, puntjes en overbindingen (puur, testbaar).
import { getLang } from './i18n.js?v=35';
// Een ritme wordt kort geschreven als tekst, gescheiden door spaties:
//   w = hele noot (4 tellen), h = halve (2), q = kwart (1), e = achtste (½)
//   een punt erachter = puntje (×1,5): 'h.' = 3 tellen, 'q.' = 1½
//   'r' erachter = rust: 'qr' = kwartrust, 'hr', 'wr', 'er'
//   '~' erachter = overgebonden aan de volgende noot: 'h~ q'
// Tellen gaan in kwartnoten (1 tel = 1 kwartnoot).
import { rand } from './util.js?v=35';

const BASE = { w: 4, h: 2, q: 1, e: 0.5 };

/**
 * @param {string} text  bijv. 'q q h | wr'  (| mag, wordt genegeerd: maatstrepen komen vanzelf)
 * @param {{ pitch?: number, notes?: number[] }} [opt]  toonhoogte (één voor alles, of per noot)
 * @returns {{ d: number, kind: string, dot: boolean, rest: boolean, tie: boolean, idx: number|null }[]}
 */
export function parseRhythm(text, { pitch = 32, notes = null } = {}) {
  let n = 0;
  return text.split(/\s+/).filter(t => t && t !== '|').map(tok => {
    const m = tok.match(/^([whqe])(\.?)(r?)(~?)$/);
    if (!m) throw new Error('Onbekend ritmeteken: ' + tok);
    const [, kind, dot, rest, tie] = m;
    const d = BASE[kind] * (dot ? 1.5 : 1);
    const idx = rest ? null : (notes ? notes[n++] ?? pitch : pitch);
    return { d, kind, dot: !!dot, rest: !!rest, tie: !!tie, idx };
  });
}

/** Startel (0-gebaseerd, in kwarten) van elke noot, en na welke noten een maatstreep komt. */
export function layout(items, beatsPerBar = 4) {
  let t = 0;
  return items.map(it => {
    const start = t; t += it.d;
    const barAfter = Math.abs(t / beatsPerBar - Math.round(t / beatsPerBar)) < 1e-9 && t > 0;
    return { ...it, start, barAfter };
  });
}

/** Totaal aantal tellen. */
export const totalBeats = items => items.reduce((s, it) => s + it.d, 0);

/** Wat je zegt bij het begin van een noot: '1', '2', … of 'en' voor de tweede helft van een tel. */
export function countLabel(start, beatsPerBar = 4) {
  const inBar = start % beatsPerBar;
  return Number.isInteger(inBar) ? String(inBar + 1) : (getLang() === 'en' ? '&' : 'en'); // tel ‘en’ / ‘and’
}

/** Momenten (in tellen) waarop je moet aanslaan: begin van elke noot die geen rust is en niet aan de vorige vastzit. */
export function onsets(items) {
  const out = [];
  layout(items).forEach((it, i, all) => {
    if (it.rest) return;
    if (i > 0 && all[i - 1].tie && !all[i - 1].rest) return; // overgebonden: niet opnieuw aanslaan
    out.push(it.start);
  });
  return out;
}

/**
 * Vergelijkt tikken met de verwachte aanslagen.
 * @param {number[]} expected  in ms vanaf het begin van de maat
 * @param {number[]} taps      in ms vanaf het begin van de maat
 * @param {number} tol         marge in ms
 * @returns {{ hit: boolean[], extra: number, ok: boolean }}
 */
export function judge(expected, taps, tol) {
  const used = new Set();
  const hit = expected.map(e => {
    let best = -1, bd = Infinity;
    taps.forEach((t, i) => { const d = Math.abs(t - e); if (!used.has(i) && d <= tol && d < bd) { bd = d; best = i; } });
    if (best >= 0) used.add(best);
    return best >= 0;
  });
  const extra = taps.length - used.size;
  return { hit, extra, ok: hit.every(Boolean) && extra === 0 };
}

// Bouwstenen per niveau, elk precies één of twee tellen, zodat een maat altijd klopt.
const CELLS = {
  values: { 1: ['q'], 2: ['h', 'q q'], 4: ['w'] },
  rests: { 1: ['q', 'qr'], 2: ['h', 'q q', 'hr', 'q qr', 'qr q'], 4: ['w'] },
  dots: { 1: ['q'], 2: ['h', 'q q'], 3: ['h.', 'q h', 'h q'], 4: ['h. q', 'q. e h', 'w'] },
  eighths: { 1: ['q', 'e e', 'qr'], 2: ['h', 'q e e', 'e e q', 'e e e e'], 4: ['w'] }
};

/** Willekeurige maat van 4 tellen voor een niveau ('values', 'rests', 'dots', 'eighths'). */
export function randomBar(level = 'values') {
  const cells = CELLS[level] || CELLS.values;
  for (let tries = 0; tries < 20; tries++) {
    let left = 4; const parts = [];
    while (left > 0) {
      const sizes = Object.keys(cells).map(Number).filter(s => s <= left);
      const size = sizes[rand(0, sizes.length - 1)];
      const opts = cells[size];
      parts.push(opts[rand(0, opts.length - 1)]);
      left -= size;
    }
    const bar = parts.join(' ');
    // Niet alleen rusten, en bij niveau 'values' niet steeds een hele noot.
    if (/^(\S+r ?)+$/.test(bar)) continue;
    if (bar === 'w' && tries < 3) continue;
    return bar;
  }
  return 'q q q q';
}
