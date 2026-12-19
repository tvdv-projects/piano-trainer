// Opslag op dit apparaat. Alle sleutels beginnen met "piano:", omdat alle
// Pages-sites van tvdv-projects dezelfde localStorage delen.
const KEY = 'piano:v1';

const empty = () => ({
  version: 1,
  settings: { phase: '1', kid: false, sensitivity: 0.5, useMic: true, nameInput: 'text', sound: true, song: 'ode' },
  days: {}
});

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    const base = empty();
    return {
      version: 1,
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
