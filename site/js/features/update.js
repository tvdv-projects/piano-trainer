// Feature: versie tonen, zoeken naar updates (version.json) en bijwerken (cache legen en herladen).
import { $ } from '../ui/dom.js?v=35';
import { APP_VERSION } from '../app/version.js?v=35';
import { t } from '../core/i18n.js?v=35';

let ctx;
async function latestVersion() {
  const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('niet bereikbaar');
  return (await r.json()).version;
}
async function checkUpdate(manual = false) {
  if (manual) $('updState').textContent = t('Bezig met zoeken…');
  try {
    const v = await latestVersion();
    const newer = v > APP_VERSION;
    $('updBanner').hidden = !newer;
    $('updText').textContent = t('Versie {v} is beschikbaar', { v });
    $('updState').textContent = newer ? t('Versie {v} is beschikbaar', { v }) : t('Je hebt de nieuwste versie');
    $('updCheck').textContent = t(newer ? 'Bijwerken' : 'Zoek naar update');
    $('updCheck').classList.toggle('primary', newer);
    return newer;
  } catch (e) {
    if (manual) $('updState').textContent = t('Geen verbinding. Probeer het later opnieuw.');
    return false;
  }
}
// Haalt de nieuwste versie op: leegt de offline-cache, ververst de service worker en laadt opnieuw.
async function updateNow() {
  ctx.session.persist();
  $('updState').textContent = t('Bijwerken…');
  try {
    if ('caches' in window) for (const k of await caches.keys()) await caches.delete(k);
    const reg = await navigator.serviceWorker?.getRegistration();
    await reg?.update();
  } catch (e) { /* toch opnieuw laden */ }
  location.reload();
}
/** @type {import('../app/feature.js').Feature} */
export default {
  id: 'update',
  setup(c) {
    ctx = c;
    $('ver').textContent = t('Versie') + ' ' + APP_VERSION;
    $('verLbl').firstChild.textContent = t('Versie') + ' ' + APP_VERSION;
    $('updCheck').onclick = async () => { if ($('updCheck').classList.contains('primary')) return updateNow(); await checkUpdate(true); };
    $('updNow').onclick = updateNow;
    checkUpdate();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
  }
};
