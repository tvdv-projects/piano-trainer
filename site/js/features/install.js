// Feature: op het beginscherm zetten. Chrome/Android geeft een echte installatievraag; iPhone/iPad gaat via het
// deelmenu (Apple staat geen knop toe). Het uitlegblok [data-install] komt in de welkomstgids en in een venster voor.
import { $, isStandalone } from '../ui/dom.js?v=35';
import { exportText } from '../core/backup.js?v=35';
import { t } from '../core/i18n.js?v=35';

let ctx;
let installPrompt = null;
const isAndroid = /Android/i.test(navigator.userAgent);
function setupInstall(root) {
  const show = os => {
    root.querySelectorAll('[data-tabs] button').forEach(b => { b.classList.toggle('on', b.dataset.os === os); b.setAttribute('aria-pressed', b.dataset.os === os); });
    root.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== os; });
  };
  root.querySelectorAll('[data-tabs] button').forEach(b => { b.onclick = () => show(b.dataset.os); });
  root.querySelector('[data-installnow]').onclick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt(); await installPrompt.userChoice.catch(() => {}); installPrompt = null; refreshInstall();
  };
  show(isAndroid ? 'android' : 'ios');
}
function refreshInstall() {
  const sa = isStandalone();
  document.querySelectorAll('[data-install]').forEach(r => {
    r.querySelector('[data-native]').hidden = !installPrompt;
  });
  $('installBox').hidden = sa; $('installTitle').hidden = sa; // al op beginscherm: niet nodig
}
// Venster: focus erin bij openen, terug naar de knop bij sluiten, Escape sluit.
function openModal() { $('instMsg').textContent = ''; $('installModal').hidden = false; $('instClose').focus(); }
function closeModal() { $('installModal').hidden = true; $('installBtn').focus(); }

/** @type {import('../app/feature.js').Feature} */
export default {
  id: 'install',
  setup(c) {
    ctx = c;
    document.querySelectorAll('[data-install]').forEach(setupInstall);
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; refreshInstall(); });
    window.addEventListener('appinstalled', () => { installPrompt = null; refreshInstall(); });
    refreshInstall();
    $('installBtn').onclick = openModal;
    $('instClose').onclick = closeModal;
    $('installModal').onclick = e => { if (e.target.id === 'installModal') closeModal(); };
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('installModal').hidden) closeModal(); });
    $('instCopy').onclick = async () => {
      try { await navigator.clipboard.writeText(exportText(ctx.session.data)); $('instMsg').classList.remove('err'); $('instMsg').textContent = t('Back-up gekopieerd. Ga verder met stap 2.'); }
      catch (e) { $('instMsg').classList.add('err'); $('instMsg').textContent = t('Kopiëren lukte niet. Gebruik Instellingen › Back-up maken › Download bestand.'); }
    };
  }
};
