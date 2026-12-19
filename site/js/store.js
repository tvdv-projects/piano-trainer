// Opslag op dit apparaat. Alle sleutels beginnen met "piano:", omdat alle
// Pages-sites van tvdv-projects dezelfde localStorage delen.
const KEY = 'piano:v1';

const empty = () => ({
  version: 1,
  lessons: [],
  practiced: [],
  settings: { phase: '1', kid: false, sensitivity: 0.5, useMic: true, nameInput: 'text', sound: true, song: 'ode', voice: 'piano', keyLabels: 'c', colorNotes: false, theme: 'system', onboarded: false },
  days: {}
});

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    const base = empty();
    let lessons = Array.isArray(data.lessons) ? data.lessons : [];
    // Oude opslag van afgeronde lessen (vóór versie 24) overnemen.
    try { const old = JSON.parse(localStorage.getItem('piano:lessen') || '[]'); old.forEach(id => { if (!lessons.includes(id)) lessons.push(id); }); } catch (e) {}
    return {
      version: 1,
      lessons,
      practiced: Array.isArray(data.practiced) ? data.practiced : [],
      settings: { ...base.settings, ...(data.settings || {}) },
      days: data.days || {}
    };
  } catch (e) {
    return empty();
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

// Vraag de browser om de opslag niet op te ruimen. Geen garantie.
export function askPersist() {
  try {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  } catch (e) { /* niet ondersteund */ }
}

const pad = n => String(n).padStart(2, '0');
export const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

// Back-up als tekst (JSON). Herkenbaar aan "app" en met versienummer voor latere versies.
export function exportText(data) {
  return JSON.stringify({ app: 'piano-trainer', version: 1, exported: new Date().toISOString(), settings: data.settings, days: data.days, lessons: data.lessons || [], practiced: data.practiced || [] });
}

// Terugzetten: voegt samen in plaats van te overschrijven. Per dag en per veld telt de hoogste waarde,
// zodat er nooit voortgang verloren gaat (ook niet als je dezelfde back-up twee keer terugzet).
// Gemiddelde tijden horen bij een aantal en worden samen met dat aantal overgenomen.
export function importText(data, text) {
  let inc;
  try { inc = JSON.parse(text.trim()); } catch (e) { throw new Error('Dit is geen geldige back-up.'); }
  if (!inc || inc.app !== 'piano-trainer' || typeof inc.days !== 'object') throw new Error('Dit is geen back-up van Pianotraining.');
  if (inc.version > 1) throw new Error('Deze back-up komt uit een nieuwere versie. Ververs de app en probeer opnieuw.');
  const PAIRS = { avgMs: 'correct', playAvgMs: 'playNotes' };
  let n = 0;
  for (const [day, v] of Object.entries(inc.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !v || typeof v !== 'object') continue;
    const cur = data.days[day] || {};
    const out = { ...cur };
    for (const [k, x] of Object.entries(v)) {
      if (typeof x !== 'number' || !isFinite(x) || x < 0) continue;
      if (k in PAIRS) continue;
      out[k] = Math.max(cur[k] || 0, x);
    }
    for (const [avg, cnt] of Object.entries(PAIRS)) {
      if (typeof v[avg] === 'number' && (v[cnt] || 0) > (cur[cnt] || 0)) out[avg] = v[avg];
    }
    data.days[day] = out;
    n++;
  }
  if (Array.isArray(inc.lessons)) { data.lessons ||= []; inc.lessons.forEach(id => { if (typeof id === 'number' && !data.lessons.includes(id)) data.lessons.push(id); }); }
  if (Array.isArray(inc.practiced)) { data.practiced ||= []; inc.practiced.forEach(id => { if (typeof id === 'number' && !data.practiced.includes(id)) data.practiced.push(id); }); }
  return n;
}
