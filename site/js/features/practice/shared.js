// Gedeelde toestand van de oefenschermen (Note Rush, Spelen, Benoemen, Gehoor, Dagtraining, oefening bij een les).
import { $ } from '../../ui/dom.js?v=35';
import { rand } from '../../core/util.js?v=35';
import { rangesFor } from '../../core/ranges.js?v=35';
import { markPracticed } from '../../core/progress.js?v=35';
import { record, keyLabel } from '../../core/notestats.js?v=35';
import { t } from '../../core/i18n.js?v=35';

export const LABEL = { rush: 'Note Rush', play: 'Spelen', name: 'Benoemen', ear: 'Gehoor', rhythm: 'Ritme' };

/** Toestand. ctx wordt bij setup gevuld. */
export const S = {
  /** @type {import('../../app/feature.js').Ctx} */ ctx: null,
  active: false,        // staat een oefenscherm open?
  mode: 'training',     // 'training' of vrij: 'rush' | 'play' | 'name' | 'ear'
  override: null,       // oefening bij een les: { id, mode, ranges, goal, piano, hint, done }
  count: 0,             // goede noten in de oefening bij een les
  lastActive: 0,
  tally: {}             // deze keer (sinds het scherm openging): per sleutel { n, wrong }
};

/**
 * Antwoord vastleggen in de statistiek per noot (blijvend) en in de telling van deze keer.
 * key = sleutel uit core/notestats.js; r = { ok, ms, w, as }.
 */
export function track(key, r) {
  record(S.ctx.session.stats, key, r);
  const t = S.tally[key] || (S.tally[key] = { n: 0, wrong: 0 });
  t.n++; if (!r.ok) t.wrong += r.w ?? 1;
  showWeakNow();
}

/** Regel ‘Lastig nu: …’: na minstens 8 antwoorden, de noten waarmee het deze keer minstens twee keer misging. */
export function showWeakNow() {
  const all = Object.entries(S.tally), n = all.reduce((a, [, t]) => a + t.n, 0);
  const bad = all.filter(([, t]) => t.wrong >= 2).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 3);
  const el = $('weakNow');
  el.hidden = n < 8 || !bad.length;
  if (!el.hidden) el.innerHTML = `<b>${t('Lastig nu:')}</b> ${bad.map(([k]) => keyLabel(k) + (k.startsWith('g:') ? t(' (gehoor)') : '')).join(' · ')}`;
}

export const settings = () => S.ctx.session.settings;
export const soundOn = () => settings().sound !== false;

/** Je deed iets: telt mee voor de oefentijd in vrij oefenen. */
export const activity = () => { S.lastActive = Date.now(); };

/** Notenbereiken die nu gelden (oefening bij een les gaat voor). */
export const ranges = () => (S.override ? S.override.ranges : rangesFor(settings()));
export const pickRange = () => { const r = ranges(); return r[rand(0, r.length - 1)]; };

/** Voortgang van de oefening bij een les bijwerken. */
export function oefenHit(n = 1) {
  const o = S.override;
  if (!o) return;
  S.count = Math.min(o.goal, S.count + n);
  $('oefenFill').style.width = (S.count / o.goal * 100) + '%';
  $('oefenTxt').textContent = t('{n} van {m}', { n: S.count, m: o.goal });
  if (S.count >= o.goal && !o.done) {
    o.done = true;
    if (typeof o.id === 'number') markPracticed(S.ctx.session.data, o.id);
    S.ctx.session.persist();
    $('oefenDone').hidden = false;
  }
}
