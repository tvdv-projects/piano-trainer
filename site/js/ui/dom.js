// Kleine DOM-hulpjes.
export const $ = id => document.getElementById(id);

/** Rij knoppen met notennamen (C D E …), optioneel met kleurstreep. */
export function nameButtons(names, colors = null) {
  return names.map((x, i) => `<button data-i="${i}"${colors ? ` style="border-bottom:5px solid ${colors[i]}"` : ''}>${x}</button>`).join('');
}

/** Klik op een knop binnen el → handler(knop). */
export const onButton = (el, handler) => { el.onclick = e => { const b = e.target.closest('button'); if (b) handler(b); }; };

/** Draait op een standalone (beginscherm) app? */
export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
