// Statistieken over de opgeslagen oefendagen (puur, testbaar).
import { dayKey, lastDays } from './util.js?v=33';

const ACTIVITIES = ['rush', 'play', 'name', 'ear'];

/** Geoefende minuten op een dag (afgerond). */
export const minutes = d => (d ? Math.round(ACTIVITIES.reduce((s, k) => s + (d[k] || 0), 0) / 60) : 0);

/** Aantal dagen op rij; vandaag telt mee als er al geoefend is, anders vanaf gisteren. */
export function streak(days, now = new Date()) {
  let n = 0; const d = new Date(now);
  if (!minutes(days[dayKey(d)])) d.setDate(d.getDate() - 1);
  while (minutes(days[dayKey(d)]) > 0 && n < 3650) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/** Aantal dagen waarop er geoefend is. */
export const practicedDays = days => Object.values(days).filter(d => minutes(d) > 0).length;

/** Samenvatting van de laatste 7 dagen. */
export function weekSummary(days, now = new Date()) {
  let sec = 0, cor = 0, tot = 0, notes = 0, msSum = 0, ec = 0, et = 0;
  lastDays(7, now).forEach(k => {
    const x = days[k]; if (!x) return;
    sec += ACTIVITIES.reduce((s, a) => s + (x[a] || 0), 0);
    cor += x.correct || 0; tot += x.total || 0;
    notes += x.playNotes || 0; msSum += (x.playAvgMs || 0) * (x.playNotes || 0);
    ec += x.earCorrect || 0; et += x.earTotal || 0;
  });
  return {
    minutes: Math.round(sec / 60),
    accuracy: tot ? Math.round(100 * cor / tot) : null,
    earAccuracy: et ? Math.round(100 * ec / et) : null,
    notes,
    avgNoteMs: notes ? msSum / notes : null
  };
}

/** Lopend gemiddelde: nieuw gemiddelde na de n-de waarde x. */
export const runningAvg = (avg, x, n) => Math.round((avg || 0) + (x - (avg || 0)) / n);
