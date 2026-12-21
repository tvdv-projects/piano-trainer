// Leerpad: welke les wanneer aan de beurt is. Regels per les:
// after = eerst deze les, phase = vanaf deze fase (of eerder als je verder bent), days = aantal oefendagen.
// Een les is ‘aanbevolen’ zodra aan alle regels is voldaan; openen kan altijd.
import { t } from './i18n.js?v=35';

export const PATH = [
  { id: 0 },
  { id: 1, after: 0 },
  { id: 2, after: 1 },
  { id: 3, after: 2 },
  { id: 6, after: 3, days: 2 },
  { id: 5, after: 6, days: 4, orPhase: 2 },
  { id: 4, after: 5, phase: 3 },
  // Deel 2 · Ritme: na Deel 1, één les tegelijk (de oefening bij elke les komt eerst).
  { id: 7, after: 4 },
  { id: 8, after: 7 },
  { id: 9, after: 8 },
  { id: 10, after: 9 },
  { id: 11, after: 10 },
  // Deel 3 · Zwarte toetsen en toonsoorten: na de bassleutel (Deel 1), los van het ritmedeel.
  { id: 12, after: 4, days: 7 },
  { id: 13, after: 12 },
  { id: 14, after: 13 }
];

const phaseNames = { 2: 'week 3–4', 3: 'week 5–6 (bassleutel)', 4: 'week 7–8' };

// ctx = { done: Set van les-ids, phase: getal, days: aantal dagen met oefening }
export function status(step, ctx, titleOf) {
  if (ctx.done.has(step.id)) return { state: 'done' };
  const why = [];
  if (step.after !== undefined && !ctx.done.has(step.after)) why.push(t('na ‘{x}’', { x: titleOf(step.after) }));
  const phaseOk = step.phase === undefined || ctx.phase >= step.phase;
  if (!phaseOk) why.push(t('vanaf fase {x}', { x: t(phaseNames[step.phase]) }));
  if (step.days !== undefined && ctx.days < step.days && !(step.orPhase && ctx.phase >= step.orPhase)) {
    why.push(t('na {n} dagen oefenen (nu {m})', { n: step.days, m: ctx.days }));
  }
  return why.length ? { state: 'later', why: why.join(', ') } : { state: 'ready' };
}

export function nextStep(ctx, titleOf) {
  for (const s of PATH) { const st = status(s, ctx, titleOf); if (st.state === 'ready') return s; }
  return null;
}
