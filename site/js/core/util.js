// Kleine, pure hulpfuncties (geen DOM).
import { dec } from './i18n.js?v=35';

/** Willekeurig geheel getal van lo tot en met hi. */
export const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

/** Getal met voorloopnul: 5 → "05". */
export const pad = n => String(n).padStart(2, '0');

/** Seconden als m:ss. */
export const fmt = s => Math.floor(s / 60) + ':' + pad(s % 60);

/** Milliseconden als "1,8 s" (Engels: "1.8 s"). */
export const secs = ms => dec(ms / 1000) + ' s';

/** Lokale datum als YYYY-MM-DD (nooit toISOString: dat is UTC). */
export const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

/** De laatste n datums (oud → nieuw), eindigend bij `now`. */
export function lastDays(n, now = new Date()) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) { const x = new Date(now); x.setDate(x.getDate() - i); out.push(dayKey(x)); }
  return out;
}
