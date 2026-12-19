// Opslag-adapter voor de Storage-poort: localStorage van de browser.
// Alle sleutels beginnen met "piano:", omdat alle Pages-sites van tvdv-projects dezelfde localStorage delen.

/** @returns {import('../ports/index.js').Storage} */
export function createLocalStorage() {
  return {
    get: k => localStorage.getItem(k),
    set: (k, v) => localStorage.setItem(k, v),
    /** Vraagt de browser de opslag niet op te ruimen. Geen garantie. */
    persist() { try { navigator.storage?.persist?.(); } catch (e) { /* niet ondersteund */ } }
  };
}
