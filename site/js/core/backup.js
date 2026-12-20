// Back-up van één profiel als tekst, en samenvoegend terugzetten (puur, testbaar).

/** Back-up van een profiel. Schema 2; oudere back-ups (schema 1) worden bij import herkend. */
export function exportText(profile) {
  const { name, settings, days, lessons, practiced, noteStats } = profile;
  return JSON.stringify({ app: 'piano-trainer', schema: 2, exported: new Date().toISOString(), profile: { name, settings, days, lessons: lessons || [], practiced: practiced || [], noteStats: noteStats || {} } });
}

const PAIRS = { avgMs: 'correct', playAvgMs: 'playNotes' };
const mergeList = (into, from) => { if (Array.isArray(from)) from.forEach(id => { if (typeof id === 'number' && !into.includes(id)) into.push(id); }); };

/**
 * Zet een back-up terug in `profile` (wijzigt het object). Voegt samen: per dag en per veld telt de hoogste waarde;
 * gemiddelden gaan mee met hun aantal. Lessen en oefeningen worden samengevoegd. Geeft het aantal dagen terug.
 * @throws {Error} met een Nederlandse melding als de tekst geen geldige back-up is.
 */
export function importText(profile, text) {
  let inc;
  try { inc = JSON.parse(String(text).trim()); } catch (e) { throw new Error('Dit is geen geldige back-up.'); }
  if (!inc || inc.app !== 'piano-trainer') throw new Error('Dit is geen back-up van Pianotraining.');
  const schema = inc.schema || inc.version || 1;
  if (schema > 2) throw new Error('Deze back-up komt uit een nieuwere versie. Ververs de app en probeer opnieuw.');
  const src = schema >= 2 ? inc.profile : inc;           // schema 1: velden staan bovenaan
  if (!src || typeof src.days !== 'object') throw new Error('Dit is geen back-up van Pianotraining.');
  let n = 0;
  for (const [day, v] of Object.entries(src.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !v || typeof v !== 'object') continue;
    const cur = profile.days[day] || {};
    const out = { ...cur };
    for (const [k, x] of Object.entries(v)) {
      if (typeof x !== 'number' || !isFinite(x) || x < 0 || k in PAIRS) continue;
      out[k] = Math.max(cur[k] || 0, x);
    }
    for (const [avg, cnt] of Object.entries(PAIRS)) {
      if (typeof v[avg] === 'number' && (v[cnt] || 0) > (cur[cnt] || 0)) out[avg] = v[avg];
    }
    profile.days[day] = out;
    n++;
  }
  profile.lessons ||= []; profile.practiced ||= [];
  mergeList(profile.lessons, src.lessons);
  mergeList(profile.practiced, src.practiced);
  // Statistiek per noot: per noot wint de versie die de noot vaker zag.
  if (src.noteStats && typeof src.noteStats === 'object') {
    profile.noteStats ||= {};
    for (const [k, e] of Object.entries(src.noteStats)) {
      if (!e || typeof e.seen !== 'number' || !Array.isArray(e.recent)) continue;
      if (!profile.noteStats[k] || profile.noteStats[k].seen < e.seen) profile.noteStats[k] = e;
    }
  }
  return n;
}
