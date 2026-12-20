// Voortgang in het leerpad, berekend uit een profiel (puur).
import { PATH, nextStep } from './path.js?v=31';
import { PRACTICE } from './practice.js?v=31';
import { titleOf } from './lessons.js?v=31';
import { practicedDays } from './stats.js?v=31';

export const PATH_IDS = PATH.map(p => p.id);

/** Context voor de leerpadregels. */
export const pathContext = profile => ({
  done: new Set(profile.lessons),
  phase: profile.settings.kid ? 1 : +profile.settings.phase,
  days: practicedDays(profile.days)
});

/** Volgende aanbevolen les, of null. */
export const nextLesson = profile => nextStep(pathContext(profile), titleOf);

/** Eerste bekeken les waarvan de oefening nog niet gedaan is, of undefined. */
export const lessonToPractice = profile =>
  PATH_IDS.find(id => profile.lessons.includes(id) && !profile.practiced.includes(id) && PRACTICE[id]);

/** Telling voor het dashboard. */
export function pathProgress(profile) {
  const seen = PATH_IDS.filter(id => profile.lessons.includes(id)).length;
  const done = PATH_IDS.filter(id => profile.practiced.includes(id)).length;
  return { total: PATH_IDS.length, seen, done };
}

/** Markeert een les als bekeken. Geeft true als dat nieuw was. */
export function markLesson(profile, id) {
  if (profile.lessons.includes(id)) return false;
  profile.lessons.push(id); return true;
}

/** Markeert de oefening bij een les als gedaan. Geeft true als dat nieuw was. */
export function markPracticed(profile, id) {
  if (profile.practiced.includes(id)) return false;
  profile.practiced.push(id); return true;
}
