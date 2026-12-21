// Startpunt (composition root): adapters kiezen, de sessie maken, features aanmelden en de router starten.
// Hier en alleen hier worden concrete adapters aan de rest gekoppeld. Zie ARCHITECTURE.md.
import { createLocalStorage } from './adapters/storage-local.js?v=35';
import { createSynth } from './adapters/sound-synth.js?v=35';
import { createRepository } from './state/repository.js?v=35';
import { createSession } from './state/session.js?v=35';
import { createEvents } from './app/events.js?v=35';
import { createRouter } from './app/router.js?v=35';
import { isStandalone } from './ui/dom.js?v=35';
import { setLang, resolveLang, getLang } from './core/i18n.js?v=35';
import { localizeData } from './i18n/apply.js?v=35';
import { translateDom } from './ui/i18n-dom.js?v=35';
import home from './features/home.js?v=35';
import settings from './features/settings.js?v=35';
import practice from './features/practice/index.js?v=35';
import lessons from './features/lessons.js?v=35';
import notes from './features/notes.js?v=35';
import onboarding from './features/onboarding.js?v=35';
import update from './features/update.js?v=35';
import install from './features/install.js?v=35';

// Altijd bovenaan beginnen: iOS zet na een herlaadactie anders de oude scrollpositie terug.
try { history.scrollRestoration = 'manual'; } catch (e) {}
if (isStandalone()) document.documentElement.classList.add('standalone');

const storage = createLocalStorage();
const repo = createRepository(storage);
/** @type {import('./app/feature.js').Ctx} */
const ctx = { session: createSession(repo), sound: createSynth(), storage, events: createEvents(), nav: { prev: '' } };

// Taal (per profiel; 'auto' volgt het apparaat): eerst de gegevens en de vaste teksten, dan pas de schermen.
setLang(resolveLang(ctx.session.settings.lang, navigator.language));
localizeData(getLang());
translateDom(document.body);

// Volgorde telt: instellingen eerst (thema, kleuren, klank), dan de schermen.
const features = [settings, practice, lessons, notes, home, onboarding, update, install];
features.forEach(f => f.setup?.(ctx));

const persist = () => repo.save();
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
// Eerste tik ergens in de app: geluid alvast vrijgeven (iOS).
document.addEventListener('pointerdown', () => ctx.sound.unlock(), { once: true, capture: true });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  // Neemt een nieuwe service worker het over (na een update), dan één keer opnieuw laden met de nieuwste versie.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return;
    reloaded = true; persist(); location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
}

createRouter([settings, practice, lessons, notes], home, ctx.nav).start();
window.addEventListener('pageshow', () => window.scrollTo(0, 0));
setTimeout(() => window.scrollTo(0, 0), 50);
