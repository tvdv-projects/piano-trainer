// Schermklavier met witte toetsen (diatonische index lo..hi) en zwarte toetsen ter oriëntatie.
import { NAMES, idxToMidi } from '../core/note.js?v=31';

/**
 * @param {HTMLElement} el
 * @param {number} lo  laagste witte toets
 * @param {number} hi  hoogste witte toets
 * @param {'none'|'c'|'all'} labels  welke toetsen een naam krijgen
 * @param {boolean} black  zwarte toetsen ook als knop (data-m = MIDI-nummer), voor oefeningen met kruizen en mollen
 */
export function renderPiano(el, lo, hi, labels = 'c', black = false) {
  const n = hi - lo + 1;
  let w = '', b = '';
  for (let k = lo; k <= hi; k++) {
    const l = k % 7, i = k - lo;
    const lbl = labels === 'all' ? `<span>${k === 28 ? 'C·' : NAMES[l]}</span>` : (labels === 'c' && l === 0 ? `<span>${k === 28 ? 'C·' : 'C'}</span>` : '');
    w += `<button data-k="${k}" aria-label="${NAMES[l]}${Math.floor(k / 7)}">${lbl}</button>`;
    // Zwarte toets rechts van C, D, F, G en A (niet na de laatste toets).
    if ([0, 1, 3, 4, 5].includes(l) && k < hi) {
      const st = `left:calc(${(i + 1) / n * 100}% - ${0.3 / n * 100}%);width:${0.6 / n * 100}%`;
      b += black ? `<button class="bk" data-m="${idxToMidi(k) + 1}" aria-label="${NAMES[l]}♯" style="${st}"></button>` : `<i style="${st}"></i>`;
    }
  }
  el.innerHTML = `<div class="white">${w}</div>${b}`;
}

/** Bereik van het klavier: vanaf de C onder het notenbereik, minstens `octaves` octaven breed en altijd tot en met hi. */
export function pianoSpan(lo, hi, octaves = 2) {
  const start = Math.floor(lo / 7) * 7;
  return [start, Math.max(hi, start + Math.round(7 * octaves))];
}
