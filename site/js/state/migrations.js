// Schemamigraties voor de opgeslagen gegevens (puur: geen localStorage). Zie docs/adr/0004 en docs/data-model.md.
// Regel: alleen toevoegen. Een migratie verandert de oude sleutel nooit, zodat terugvallen altijd kan.

export const SCHEMA = 2;

/** Standaardinstellingen van een nieuw profiel. Nieuwe instellingen hier toevoegen (met een veilige standaard). */
export const DEFAULT_SETTINGS = Object.freeze({
  phase: '1', kid: false, sensitivity: 0.5, useMic: true, nameInput: 'text', sound: true, song: 'ode',
  voice: 'piano', keyLabels: 'c', colorNotes: false, theme: 'system', onboarded: false, awake: true, lang: 'auto'
});

/** Een leeg profiel. */
export const emptyProfile = (name = 'Ik') => ({
  name, color: '#ef4a35', settings: { ...DEFAULT_SETTINGS }, days: {}, lessons: [], practiced: [], noteStats: {}
});

/** Een leeg document met één profiel. */
export const emptyDoc = () => ({ schema: SCHEMA, activeProfile: 'p1', profiles: { p1: emptyProfile() } });

const ids = x => (Array.isArray(x) ? x.filter(n => typeof n === 'number') : []);
const union = (a, b) => [...new Set([...a, ...b])];

/** Vult een profiel aan met ontbrekende velden (nieuwe instellingen krijgen hun standaard). */
export function normalizeProfile(p) {
  const base = emptyProfile(p?.name || 'Ik');
  return {
    ...base, ...p,
    settings: { ...base.settings, ...(p?.settings || {}) },
    days: p?.days && typeof p.days === 'object' ? p.days : {},
    lessons: ids(p?.lessons),
    practiced: ids(p?.practiced),
    noteStats: p?.noteStats && typeof p.noteStats === 'object' && !Array.isArray(p.noteStats) ? p.noteStats : {}
  };
}

/**
 * Schema 1 (sleutel piano:v1, en de nog oudere piano:lessen) → schema 2 (profielen).
 * @param {object|null} v1 inhoud van piano:v1
 * @param {number[]} [oldLessons] inhoud van piano:lessen (vóór versie 24)
 */
export function migrate1to2(v1, oldLessons = []) {
  const doc = emptyDoc();
  if (!v1 || typeof v1 !== 'object') { doc.profiles.p1.lessons = ids(oldLessons); return doc; }
  doc.profiles.p1 = normalizeProfile({
    settings: v1.settings, days: v1.days,
    lessons: union(ids(v1.lessons), ids(oldLessons)),
    practiced: v1.practiced
  });
  return doc;
}

/** Maakt van wat er in de opslag staat een geldig document van het huidige schema. */
export function upgrade({ v2 = null, v1 = null, oldLessons = [] } = {}) {
  let doc = v2 && v2.schema === 2 && v2.profiles ? v2 : (v1 || oldLessons.length ? migrate1to2(v1, oldLessons) : emptyDoc());
  const profiles = {};
  for (const [id, p] of Object.entries(doc.profiles || {})) profiles[id] = normalizeProfile(p);
  if (!Object.keys(profiles).length) profiles.p1 = emptyProfile();
  const active = profiles[doc.activeProfile] ? doc.activeProfile : Object.keys(profiles)[0];
  return { schema: SCHEMA, activeProfile: active, profiles };
}
