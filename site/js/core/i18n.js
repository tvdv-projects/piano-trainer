// Taal (Nederlands of Engels). Nederlands is de brontaal: de Nederlandse tekst is zelf de sleutel,
// en i18n/en.js vertaalt hem. Ontbreekt een vertaling, dan blijft het Nederlands staan (tools/i18n-check.mjs vindt die).
// Puur: geen DOM. Het vertalen van de vaste teksten in index.html doet ui/i18n-dom.js.
import EN from '../i18n/en.js?v=35';

let lang = 'nl';
export const LANGS = ['nl', 'en'];
export const getLang = () => lang;
export const setLang = l => { lang = l === 'en' ? 'en' : 'nl'; };

/** Instelling ('auto', 'nl' of 'en') + taal van het apparaat → 'nl' of 'en'. Automatisch: Nederlands alleen op een Nederlandstalig apparaat. */
export const resolveLang = (pref, deviceLang = '') => (pref === 'nl' || pref === 'en' ? pref : /^nl\b/i.test(deviceLang) ? 'nl' : 'en');

/** Nederlandse tekst → tekst in de huidige taal. {naam} wordt ingevuld uit vars. */
export function t(s, vars = null) {
  let out = lang === 'en' && Object.prototype.hasOwnProperty.call(EN, s) ? EN[s] : s;
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return out;
}

/** Bestaat er een vertaling? (Voor de DOM-vertaler: korte losse woorden alleen als ze in het woordenboek staan.) */
export const has = s => Object.prototype.hasOwnProperty.call(EN, s);

/** Kommagetal in de huidige taal: 1,5 of 1.5. */
export const dec = (x, d = 1) => (lang === 'en' ? x.toFixed(d) : x.toFixed(d).replace('.', ','));
