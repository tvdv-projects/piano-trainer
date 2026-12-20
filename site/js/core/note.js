// Notenmodel. Een witte toets is een diatonische index: C4 (middelste C) = 28, D4 = 29 … B4 = 34, C5 = 35.
// index % 7 is de notennaam (0 = C … 6 = B), Math.floor(index / 7) het octaaf.
// Later uit te breiden met verhoging (kruis/mol) en duur; zie docs/data-model.md.
import { rand } from './util.js?v=30';

export const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const NAMES12 = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const NATURAL = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };

/** Diatonische index → MIDI-nummer (C4 = 60). */
export const idxToMidi = idx => 12 * (Math.floor(idx / 7) + 1) + SEMI[idx % 7];

/** Diatonische index → frequentie in Hz. */
export const freqOf = idx => 440 * 2 ** ((idxToMidi(idx) - 69) / 12);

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
