// Notenmodel. Een witte toets is een diatonische index: C4 (middelste C) = 28, D4 = 29 … B4 = 34, C5 = 35.
// index % 7 is de notennaam (0 = C … 6 = B), Math.floor(index / 7) het octaaf.
// Later uit te breiden met verhoging (kruis/mol) en duur; zie docs/data-model.md.
import { rand } from './util.js?v=35';

export const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const NAMES12 = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const NATURAL = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };

/** Diatonische index → MIDI-nummer (C4 = 60). */
export const idxToMidi = idx => 12 * (Math.floor(idx / 7) + 1) + SEMI[idx % 7];

// Noot met verhoging (Deel 3): een getal is een witte toets; een tekst als '31#' (Fis), '34b' (Bes) of '31n'
// (F met herstellingsteken) is dezelfde plek op de balk met een kruis, mol of herstellingsteken ervoor.
const ALT = { '#': 1, b: -1, n: 0 };
export const SIGN = { '#': '♯', b: '♭', n: '♮' };

/** Noot (getal of tekst) → { idx, alt, sign }. */
export function tok(t) {
  if (typeof t === 'number') return { idx: t, alt: 0, sign: '' };
  const m = /^(\d+)([#bn])$/.exec(String(t));
  if (!m) throw new Error('Onbekende noot: ' + t);
  return { idx: +m[1], alt: ALT[m[2]], sign: m[2] };
}

/** Noot (getal of tekst) → MIDI-nummer. */
export const tokMidi = t => { const { idx, alt } = tok(t); return idxToMidi(idx) + alt; };

/** Naam van een noot met teken, bijv. 'F♯'. */
export const tokName = t => { const { idx, sign } = tok(t); return NAMES[idx % 7] + (sign && sign !== 'n' ? SIGN[sign] : ''); };

/** Noot → toets: { w: witte toets } of { b: witte toets waarna de zwarte komt }. E♯ = F, C♭ = B. */
const HAS_BLACK = [0, 1, 3, 4, 5];
export function keyOf(t) {
  const { idx, alt } = tok(t);
  if (alt === 1) return HAS_BLACK.includes(idx % 7) ? { b: idx } : { w: idx + 1 };
  if (alt === -1) return HAS_BLACK.includes((idx + 6) % 7) ? { b: idx - 1 } : { w: idx - 1 };
  return { w: idx };
}

/** Noot (getal of tekst, zie tok) → frequentie in Hz. */
export const freqOf = t => 440 * 2 ** ((tokMidi(t) - 69) / 12);

/** Frequentie → dichtstbijzijnde MIDI-nummer. */
export const freqToMidi = f => Math.round(69 + 12 * Math.log2(f / 440));

/** MIDI-nummer → notennaam-index 0–6, of null voor een zwarte toets. */
export const letterOf = midi => NATURAL[((midi % 12) + 12) % 12] ?? null;

/** MIDI-nummer → naam met octaaf, bijv. "E4". */
export const midiName = midi => NAMES12[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);

/** Korte melodie die in kleine stapjes beweegt, binnen [lo, hi]. */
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
