// De gegevens (lessen, delen, oefenhints, liedjes) in de gekozen taal zetten. Eén keer bij het starten,
// vóór de features; een andere taal kiezen laadt de app opnieuw. Nederlands = niets doen.
import { LESSONS, PARTS } from '../core/lessons.js?v=35';
import { PRACTICE } from '../core/practice.js?v=35';
import { SONGS } from '../core/songs.js?v=35';
import { LESSONS_EN, PARTS_EN, HINTS_EN, SONGS_EN } from './lessons.en.js?v=35';

export function localizeData(lang) {
  if (lang !== 'en') return;
  LESSONS.forEach(l => {
    const e = LESSONS_EN[l.id];
    if (!e) return;
    l.title = e.title; l.sub = e.sub;
    l.scenes.forEach((sc, i) => { if (e.scenes[i]) sc.t = e.scenes[i]; });
  });
  PARTS.forEach((p, i) => { const e = PARTS_EN[i]; if (!e) return; p.title = e.title; if (p.items && e.items) p.items = e.items; });
  Object.entries(HINTS_EN).forEach(([id, h]) => { if (PRACTICE[id]) PRACTICE[id].hint = h; });
  SONGS.forEach(s => { s.title = SONGS_EN.titles[s.id] || s.title; s.group = SONGS_EN.groups[s.group] || s.group; });
}
