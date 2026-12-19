// Schermklavier met witte toetsen (diatonische index lo..hi) en zwarte toetsen ter oriëntatie.
import { NAMES } from '../core/note.js?v=26';

/**
 * @param {HTMLElement} el
 * @param {number} lo  laagste witte toets
 * @param {number} hi  hoogste witte toets
 * @param {'none'|'c'|'all'} labels  welke toetsen een naam krijgen
 */
export function renderPiano(el, lo, hi, labels = 'c') {
  const n = hi - lo + 1;
  let w = '', b = '';
  for (let k = lo; k <= hi; k++) {
    const l = k % 7, i = k - lo;
    const lbl = labels === 'all' ? `<span>${k === 28 ? 'C·' : NAMES[l]}</span>` : (labels === 'c' && l === 0 ? `<span>${k === 28 ? 'C·' : 'C'}</span>` : '');
    w += `<button data-k="${k}" aria-label="${NAMES[l]}${Math.floor(k / 7)}">${lbl}</button>`;
    // Zwarte toets rechts van C, D, F, G en A (niet na de laatste toets).
    if ([0, 1, 3, 4, 5].includes(l) && k < hi) b += `<i style="left:calc(${(i + 1) / n * 100}% - ${0.3 / n * 100}%);width:${0.6 / n * 100}%"></i>`;
  }
  el.innerHTML = `<div class="white">${w}</div>${b}`;
}

/** Bereik van het klavier: vanaf de C onder het notenbereik, minstens `octaves` octaven, tot voorbij hi. */
export function pianoSpan(lo, hi, octaves = 2) {
  const start = Math.floor(lo / 7) * 7;
  let end = start + 7 * octaves;
  while (end < hi) end += 7;
  return [start, end];
}
