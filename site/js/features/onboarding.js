// Feature: welkomstgids bij het eerste bezoek. Opnieuw te openen via Instellingen (event 'onboarding').
import { $, isStandalone } from '../ui/dom.js?v=35';
import { t } from '../core/i18n.js?v=35';

let ctx, idx = 0;
// Vanaf het beginscherm is de installatiestap niet nodig.
const slides = () => [...$('wSlides').children].filter(x => !(isStandalone() && x.id === 'wInstall'));
function show(i) {
  const sl = slides(); idx = Math.max(0, Math.min(sl.length - 1, i));
  [...$('wSlides').children].forEach(x => { x.hidden = x !== sl[idx]; });
  $('wDots').innerHTML = sl.map((_, k) => `<i class="${k === idx ? 'on' : ''}"></i>`).join('');
  $('wNext').textContent = t(idx === sl.length - 1 ? 'Beginnen' : 'Volgende');
  $('wSkip').hidden = idx === sl.length - 1;
}
function open() { $('welcome').hidden = false; show(0); }
function close() { $('welcome').hidden = true; ctx.session.set('onboarded', true); }

/** @type {import('../app/feature.js').Feature} */
export default {
  id: 'onboarding',
  setup(c) {
    ctx = c;
    $('wNext').onclick = () => { if (idx === slides().length - 1) close(); else show(idx + 1); };
    $('wSkip').onclick = close;
    ctx.events.on('onboarding', open);
    // Bestaande gebruikers (met voortgang) slaan de gids over.
    const s = ctx.session;
    if (!s.settings.onboarded && Object.keys(s.data.days).length) s.set('onboarded', true);
    if (!s.settings.onboarded) open();
  }
};
