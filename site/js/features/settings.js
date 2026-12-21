// Feature: instellingen (#instellingen) en back-up maken/terugzetten.
// Wijzigingen die de oefeningen raken melden we met het event 'settings'.
import { $ } from '../ui/dom.js?v=35';
import { setNoteColors } from '../ui/staff.js?v=35';
import { exportText, importText } from '../core/backup.js?v=35';
import { t } from '../core/i18n.js?v=35';

let ctx;
const S = () => ctx.session.settings;

/** Thema op de pagina én de kleur van de statusbalk (theme-color) zetten. */
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  const metas = document.querySelectorAll('meta[name=theme-color]');
  const fixed = { light: '#ffffff', dark: '#0c0d10' }[t];
  metas.forEach(m => { m.content = fixed || (m.media.includes('dark') ? '#0c0d10' : '#ffffff'); });
}

/** Zet alle velden en globale effecten (thema, kinderstand, kleuren, klank) op de opgeslagen waarden. */
function apply() {
  const s = S();
  document.body.classList.toggle('kid', s.kid);
  $('phase').value = s.phase;
  $('phase').disabled = s.kid;
  $('kid').checked = s.kid;
  $('sens').value = s.sensitivity;
  $('sound').checked = s.sound !== false;
  $('sub').textContent = t(s.kid ? 'Kinderstand · noten C tot G' : 'Noten lezen, elke dag een beetje');
  setNoteColors(s.colorNotes);
  $('colorNotes').checked = !!s.colorNotes;
  $('keyLabels').value = s.keyLabels || 'c';
  $('theme').value = s.theme || 'system';
  $('lang').value = s.lang || 'auto';
  setTheme(s.theme || 'system');
  ctx.sound.setVoice(s.voice || 'piano');
  $('voice').value = s.voice || 'piano';
  $('earRef').checked = s.earRef !== false;
  $('awake').checked = s.awake !== false;
}
/** Opslaan, velden bijwerken en de oefeningen laten herstarten. */
const change = (k, v) => { ctx.session.set(k, v); apply(); ctx.events.emit('settings'); };

// Probeer de klank: eerste toon meteen in de tik, anders blokkeert iOS het geluid.
const demo = () => {
  ctx.sound.unlock();
  ctx.sound.play(28, 0.4);
  [30, 32, 35].forEach((n, i) => setTimeout(() => ctx.sound.play(n, i === 2 ? 1.2 : 0.4), (i + 1) * 320));
};

function setupBackup() {
  const profile = () => ctx.session.data;
  const setMsg = (m, err = false) => { $('setMsg').textContent = t(m); $('setMsg').classList.toggle('err', err); };
  $('expCopy').onclick = async () => {
    try { await navigator.clipboard.writeText(exportText(profile())); setMsg('Gekopieerd. Plak het ergens om te bewaren, of in de app op een ander apparaat.'); }
    catch (e) { $('impText').value = exportText(profile()); $('impText').select(); setMsg('Kopiëren lukte niet. De back-up staat in het tekstvak: selecteer en kopieer hem zelf.', true); }
  };
  $('expFile').onclick = () => {
    const blob = new Blob([exportText(profile())], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pianotraining-${ctx.session.today}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setMsg('Bestand gedownload.');
  };
  const doImport = text => {
    try {
      const n = importText(profile(), text);
      ctx.session.persist(); ctx.events.emit('data'); $('impText').value = '';
      setMsg(t(n === 1 ? 'Teruggezet: {n} dag samengevoegd.' : 'Teruggezet: {n} dagen samengevoegd.', { n }));
    } catch (e) { setMsg(e.message, true); }
  };
  $('impGo').onclick = () => { if (!$('impText').value.trim()) return setMsg('Plak eerst een back-up in het tekstvak.', true); doImport($('impText').value); };
  $('impText').oninput = () => setMsg('');
  $('impFile').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(doImport); e.target.value = ''; };
}

/** @type {import('../app/feature.js').Feature} */
export default {
  id: 'settings',
  views: ['vSettings'],
  match: h => h === 'instellingen',
  setup(c) {
    ctx = c;
    const set = (k, v) => ctx.session.set(k, v);
    $('voice').innerHTML = Object.entries(ctx.sound.voices).map(([k, v]) => `<option value="${k}">${t(v.label)}</option>`).join('');
    $('voice').onchange = e => { set('voice', e.target.value); ctx.sound.setVoice(e.target.value); demo(); };
    $('voiceTry').onclick = demo;
    $('keyLabels').onchange = e => set('keyLabels', e.target.value);
    $('colorNotes').onchange = e => change('colorNotes', e.target.checked);
    $('theme').onchange = e => { set('theme', e.target.value); setTheme(e.target.value); };
    // Andere taal: opslaan en opnieuw laden, dan staat alles meteen in de nieuwe taal.
    $('lang').onchange = e => { set('lang', e.target.value); ctx.session.persist(); location.reload(); };
    $('earRef').onchange = e => set('earRef', e.target.checked);
    $('awake').onchange = e => set('awake', e.target.checked);
    $('phase').onchange = e => {
      change('phase', e.target.value);
      $('phaseTip').hidden = !(+e.target.value >= 3 && !ctx.session.data.lessons.includes(4));
    };
    $('kid').onchange = e => change('kid', e.target.checked);
    $('sound').onchange = e => set('sound', e.target.checked);
    $('sens').oninput = e => { set('sensitivity', +e.target.value); ctx.events.emit('sensitivity', +e.target.value); };
    $('wAgain').onclick = () => { location.hash = ''; ctx.events.emit('onboarding'); };
    setupBackup();
    apply();
  },
  enter() { $('setBack').href = ctx.nav.prev && ctx.nav.prev !== '#instellingen' ? ctx.nav.prev : '#'; }
};
