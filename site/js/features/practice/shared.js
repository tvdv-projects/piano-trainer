// Gedeelde toestand van de oefenschermen (Note Rush, Spelen, Benoemen, Gehoor, Dagtraining, oefening bij een les).
import { $ } from '../../ui/dom.js?v=31';
import { rand } from '../../core/util.js?v=31';
import { rangesFor } from '../../core/ranges.js?v=31';
import { markPracticed } from '../../core/progress.js?v=31';

export const LABEL = { rush: 'Note Rush', play: 'Spelen', name: 'Benoemen', ear: 'Gehoor', rhythm: 'Ritme' };

/** Toestand. ctx wordt bij setup gevuld. */
export const S = {
  /** @type {import('../../app/feature.js').Ctx} */ ctx: null,
  active: false,        // staat een oefenscherm open?
  mode: 'training',     // 'training' of vrij: 'rush' | 'play' | 'name' | 'ear'
  override: null,       // oefening bij een les: { id, mode, ranges, goal, piano, hint, done }
  count: 0,             // goede noten in de oefening bij een les
  lastActive: 0
};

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
  $('oefenTxt').textContent = `${S.count} van ${o.goal}`;
  if (S.count >= o.goal && !o.done) {
    o.done = true;
    markPracticed(S.ctx.session.data, o.id);
    S.ctx.session.persist();
    $('oefenDone').hidden = false;
  }
}
