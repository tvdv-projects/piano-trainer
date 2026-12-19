// Router op basis van de #hash (zodat terugvegen werkt). Features melden zich aan; de eerste die past krijgt het scherm.
// De fallback-feature (home) neemt alles wat geen andere feature wil.

/**
 * @param {import('./feature.js').Feature[]} features
 * @param {import('./feature.js').Feature} fallback
 * @param {{ prev: string }} nav
 */
export function createRouter(features, fallback, nav) {
  const all = [...features, fallback];
  const views = [...new Set(all.flatMap(f => f.views || []))];
  let current = null;
  function route() {
    const h = location.hash.slice(1);
    const next = features.find(f => f.match?.(h)) || fallback;
    if (current && current !== next) current.leave?.(h);
    views.forEach(id => { const el = document.getElementById(id); if (el) el.hidden = !(next.views || []).includes(id); });
    current = next;
    next.enter?.(h);
    nav.prev = location.hash || '#';
    window.scrollTo(0, 0);
  }
  return { start() { window.addEventListener('hashchange', route); route(); }, route };
}
