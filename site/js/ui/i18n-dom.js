// Vaste teksten in index.html vertalen: elk tekststuk en de attributen aria-label, placeholder en title,
// op basis van het woordenboek (de Nederlandse tekst is de sleutel). Eén keer bij het starten; een andere taal
// kiezen laadt de app opnieuw.
import { t, getLang, has } from '../core/i18n.js?v=35';

const ATTRS = ['aria-label', 'placeholder', 'title'];
const norm = s => s.replace(/\s+/g, ' ').trim();

export function translateDom(root = document.body) {
  document.documentElement.lang = getLang();
  if (getLang() === 'nl') return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const key = norm(n.nodeValue);
    if (!key || !has(key)) continue;
    const lead = n.nodeValue.match(/^\s*/)[0], trail = n.nodeValue.match(/\s*$/)[0];
    n.nodeValue = lead + t(key) + trail;
  }
  root.querySelectorAll(ATTRS.map(a => `[${a}]`).join(',')).forEach(el => {
    ATTRS.forEach(a => { const v = el.getAttribute(a); if (v && has(norm(v))) el.setAttribute(a, t(norm(v))); });
  });
  document.title = t(document.title);
}
