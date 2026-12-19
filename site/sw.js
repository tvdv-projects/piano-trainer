// Service worker: de app werkt ook offline.
// - Pagina (HTML): eerst het netwerk, zodat updates meteen zichtbaar zijn; offline uit de cache.
// - Overige bestanden (JS, CSS, iconen, lettertypes): uit de cache, op de achtergrond ververst.
const CACHE = 'piano-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !isFont) return;
  if (sameOrigin && url.pathname.endsWith('/version.json')) return; // altijd vers van het netwerk

  if (req.mode === 'navigate') {
    e.respondWith(
      // no-store: niet de 10 minuten oude kopie uit de browsercache, maar echt de nieuwste versie.
      fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(res => { caches.open(CACHE).then(c => c.put('./', res.clone())); return res; })
        .catch(() => caches.match('./').then(r => r || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.open(CACHE).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })
  );
});
