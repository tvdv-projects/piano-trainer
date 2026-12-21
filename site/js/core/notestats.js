// Statistiek per noot (fase 4: slimme herhaling). Puur: geen DOM, geen opslag.
// Sleutels: '<sleutel>:<noot>' voor lezen ('t:30' = E4 in de vioolsleutel, 'b:24', 't:31#'), 'g:<letter 0–6>' voor gehoor.
// Per sleutel: { seen, correct, ms (gemiddelde reactietijd bij goed), recent: [laatste 10 uitslagen 0–1], conf: { verwisseld met: aantal } }.
import { tok, tokName, NAMES } from './note.js?v=35';
import { t as tr } from './i18n.js?v=35';

export const MIN_SEEN = 5;   // pas na zoveel keer telt een noot mee
const RECENT = 10;
export const MAX_SHARE = 0.4; // lastige noten krijgen samen hooguit 40% van de beurten

export const readKey = (clef, t) => clef + ':' + t;
export const earKey = idx => 'g:' + (tok(idx).idx % 7);
export const parseKey = key => { const [c, t] = key.split(':'); return { clef: c, t: /^\d+$/.test(t) ? +t : t }; };
const isEar = key => key.startsWith('g:');

/**
 * Een antwoord vastleggen.
 * @param {object} stats noteStats van het profiel (wordt aangepast)
 * @param {string} key
 * @param {{ ok: boolean, ms?: number|null, w?: number, as?: string|number|null }} r
 *   w = hoe zwaar een fout telt (1 = gewoon, 0,5 = via de microfoon, kan ook aan de herkenning liggen);
 *   as = wat je ervan maakte (voor verwisselingen).
 */
export function record(stats, key, { ok, ms = null, w = 1, as = null }) {
  const e = stats[key] || (stats[key] = { seen: 0, correct: 0, ms: null, recent: [], conf: {} });
  e.seen++;
  if (ok) {
    e.correct++;
    if (ms !== null && ms > 0 && ms < 20000) e.ms = e.ms === null ? Math.round(ms) : Math.round(e.ms * 0.8 + ms * 0.2);
  } else if (as !== null && as !== undefined) e.conf[as] = (e.conf[as] || 0) + 1;
  e.recent.push(ok ? 1 : 1 - w);
  if (e.recent.length > RECENT) e.recent.splice(0, e.recent.length - RECENT);
  return e;
}

/** Recente nauwkeurigheid (0–1). */
export const accuracy = e => (e.recent.length ? e.recent.reduce((a, b) => a + b, 0) / e.recent.length : 1);

/** Middelste reactietijd over alle noten van dezelfde soort (lezen of gehoor), als maat voor ‘traag’. */
export function typicalMs(stats, ear = false) {
  const v = Object.entries(stats).filter(([k, e]) => isEar(k) === ear && e.ms && e.seen >= MIN_SEEN).map(([, e]) => e.ms).sort((a, b) => a - b);
  return v.length ? v[Math.floor(v.length / 2)] : null;
}

/** Hoe lastig is een noot? { level: 'nieuw'|'sterk'|'wankel'|'lastig', score } (score: hoger = lastiger). */
export function judge(e, ref = null) {
  if (!e || e.seen < MIN_SEEN) return { level: 'nieuw', score: 0 };
  const acc = accuracy(e);
  const slow = ref && e.ms ? Math.min(0.3, Math.max(0, e.ms / ref - 1.5) * 0.3) : 0; // pas vanaf 1,5× je eigen tempo
  const score = (1 - acc) + slow;
  const level = acc < 0.7 ? 'lastig' : (acc < 0.9 || slow > 0) ? 'wankel' : 'sterk';
  return { level, score };
}

/** Lastigste noten, lastigste eerst. opts: ear (gehoor i.p.v. lezen), n, levels. */
export function weakest(stats, { ear = false, n = 3, levels = ['lastig', 'wankel'] } = {}) {
  const ref = typicalMs(stats, ear);
  return Object.entries(stats)
    .filter(([k]) => isEar(k) === ear)
    .map(([key, e]) => ({ key, ...judge(e, ref) }))
    .filter(x => levels.includes(x.level))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

/** Leesbare naam van een sleutel: 'A (bas)', 'F♯', 'A (gehoor)'. */
export function keyLabel(key) {
  if (isEar(key)) return NAMES[+key.slice(2)];
  const { clef, t } = parseKey(key);
  return tokName(t) + (clef === 'b' ? tr(' (bas)') : '');
}

/** Meest gemaakte verwisseling voor een sleutel, of null. */
export function topConfusion(e) {
  const c = Object.entries(e?.conf || {}).sort((a, b) => b[1] - a[1])[0];
  return c && c[1] >= 2 ? c[0] : null;
}

/** Gewicht voor het kiezen van een noot: lastig vaker, nieuw iets vaker. */
const WEIGHT = { lastig: 4, wankel: 2.5, nieuw: 1.3, sterk: 1 };

/**
 * Kies een index uit kandidaten, met lastige noten vaker (samen hooguit MAX_SHARE).
 * @param {string[][]} keys per kandidaat de sleutels die bij hem horen (bijv. ['t:31', 't:31#'])
 * @param {object} stats
 * @param {() => number} rnd
 */
export function pickWeighted(keys, stats, rnd = Math.random) {
  const ref = typicalMs(stats);
  const lvl = keys.map(ks => ks.map(k => judge(stats[k], ref)).sort((a, b) => b.score - a.score)[0]?.level || 'nieuw');
  let w = lvl.map(l => WEIGHT[l]);
  const weak = i => lvl[i] === 'lastig' || lvl[i] === 'wankel';
  const ww = w.reduce((a, x, i) => a + (weak(i) ? x : 0), 0), wo = w.reduce((a, x, i) => a + (weak(i) ? 0 : x), 0);
  if (ww && wo && ww / (ww + wo) > MAX_SHARE) {
    const f = (MAX_SHARE / (1 - MAX_SHARE)) * wo / ww; // schaal zodat lastig precies MAX_SHARE krijgt
    w = w.map((x, i) => (weak(i) ? x * f : x));
  }
  const total = w.reduce((a, b) => a + b, 0);
  let r = rnd() * total;
  for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; }
  return w.length - 1;
}

/* ---------- Groepen: is een heel onderwerp wankel? Dan de les als opfrisser. ---------- */
// Vioolsleutel: lijnen E4 (30) t/m F5 (38); bassleutel: G2 (18) t/m A3 (26). Daarbuiten: hulplijnen.
export const GROUPS = [
  { lesson: 12, name: 'Kruizen en mollen', test: (c, t) => typeof t === 'string' && !t.endsWith('n') },
  { lesson: 5, name: 'Hulplijnen', test: (c, t) => { const i = tok(t).idx; return c === 't' ? (i < 30 || i > 38) && i !== 28 : (i < 18 || i > 26) && i !== 28; } },
  { lesson: 4, name: 'De bassleutel', test: c => c === 'b' },
  { lesson: 3, name: 'De vioolsleutel', test: (c, t) => c === 't' && tok(t).idx >= 30 && tok(t).idx <= 38 }
];

/** Eerste onderwerp waarin minstens 3 noten samen onder 75% zitten, of null. */
export function weakGroup(stats) {
  for (const g of GROUPS) {
    const es = Object.entries(stats).filter(([k, e]) => !isEar(k) && e.seen >= MIN_SEEN && g.test(parseKey(k).clef, parseKey(k).t)).map(([, e]) => e);
    if (es.length >= 3 && es.reduce((a, e) => a + accuracy(e), 0) / es.length < 0.75) return g;
  }
  return null;
}

/* ---------- Hint vanaf de dichtstbijzijnde ankernoot ---------- */
const ANCHORS = {
  t: [[28, 'middelste C'], [32, 'G (tweede lijn)'], [35, 'C (derde ruimte)'], [38, 'F (bovenste lijn)'], [42, 'hoge C']],
  b: [[14, 'lage C'], [18, 'G (onderste lijn)'], [21, 'C (tweede ruimte)'], [24, 'F (tussen de puntjes)'], [28, 'middelste C']]
};
const WORDS = ['', 'één stap', 'twee stappen', 'drie stappen', 'vier stappen']; // vertaald bij gebruik

/** 'Twee stappen boven de G (tweede lijn)'. Voor een noot mét teken: de plek op de balk telt. */
export function anchorHint(clef, t) {
  const i = tok(t).idx;
  const [a, name] = ANCHORS[clef].reduce((best, x) => (Math.abs(x[0] - i) < Math.abs(best[0] - i) ? x : best));
  const d = i - a;
  if (d === 0) return tr('Dit is een ankernoot: de {x}', { x: tr(name) });
  const s = tr(WORDS[Math.abs(d)] || '{n} stappen', { n: Math.abs(d) });
  const out = tr(d > 0 ? '{s} boven de {x}' : '{s} onder de {x}', { s, x: tr(name) });
  return out[0].toUpperCase() + out.slice(1);
}
