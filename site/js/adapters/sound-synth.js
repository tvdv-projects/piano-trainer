// Synthesizer-adapter voor de SoundOut-poort: klanken met Web Audio, zonder geluidsbestanden.
import { freqOf } from '../core/note.js?v=32';

// Korte geluiden met de Web Audio API. Moet de eerste keer vanuit een tik starten (iOS).
// Let op: op een iPhone met de stilteschakelaar aan kan het geluid wegvallen.
let ctx = null;
// iOS 17+: geef aan dat dit muziek is, zodat het geluid ook klinkt als de stilteschakelaar aan staat.
// Als de microfoon luistert, is 'play-and-record' nodig (zet input-mic.js).
export function setAudioSession(type) {
  try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* niet ondersteund */ }
}
/**
 * Vastgelopen audiocontext opruimen (iOS: na een tijd in de achtergrond staat hij op 'interrupted' en
 * houdt hij het audiosysteem vast, waardoor de microfoon alleen stilte doorgeeft). De volgende tik maakt een nieuwe.
 */
/** @param {boolean} [force] ook een werkende context sluiten (vóór het starten van de microfoon). */
export function resetAudio(force = false) {
  if (ctx && (force || ctx.state !== 'running')) { try { ctx.close(); } catch (e) { /* al dicht */ } ctx = null; }
}
// Moet direct in een tik worden aangeroepen (niet via een timer), anders blokkeert iOS het geluid.
export function unlockAudio() { ac(); }
function ac() {
  if (!ctx && !(navigator.audioSession && navigator.audioSession.type === 'play-and-record')) setAudioSession('playback');
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}


// ---------- Klanken (synthese, geen geluidsbestanden) ----------
// Elke klank krijgt een toonhoogte f (Hz), starttijd t en lengte len (s) en speelt via 'out'.
const osc = (c, type, f, t, end) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.start(t); o.stop(end); return o; };
const gain = (c, v = 1) => { const g = c.createGain(); g.gain.value = v; return g; };
function tremolo(c, g, t, end, rate, depth) {
  const l = osc(c, 'sine', rate, t, end), d = gain(c, depth);
  l.connect(d).connect(g.gain);
}
function softClip(c, amount) {
  const ws = c.createWaveShaper(), n = 1024, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(amount * x) / Math.tanh(amount); }
  ws.curve = curve; return ws;
}

export const VOICES = {
  piano: { label: 'Piano', play(c, out, f, t, len) {
    const a = gain(c, 0); a.connect(out);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(0.34, t + 0.008);
    a.gain.exponentialRampToValueAtTime(0.13, t + Math.min(0.35, len * 0.6));
    a.gain.exponentialRampToValueAtTime(0.06, t + len);
    a.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.12);
    const end = t + len + 0.15;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(9000, f * 10), t); lp.frequency.exponentialRampToValueAtTime(Math.min(4000, f * 4), t + 0.5);
    lp.connect(a);
    [[1, 'triangle', 1], [2, 'sine', 0.35], [3, 'sine', 0.12], [4, 'sine', 0.06]].forEach(([h, ty, v]) => osc(c, ty, f * h * (1 + 0.0007 * h), t, end).connect(gain(c, v)).connect(lp));
    return end;
  } },
  rhodes: { label: 'E-piano (Rhodes-stijl)', play(c, out, f, t, len) {
    // FM: zachte, ronde toon met een belletje in de aanslag en een lichte tremolo.
    const end = t + len + 0.6;
    const a = gain(c, 0); a.connect(out);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(0.36, t + 0.006);
    a.gain.exponentialRampToValueAtTime(0.14, t + 0.6);
    a.gain.setTargetAtTime(0.0001, t + len, 0.18);
    tremolo(c, a, t, end, 4.5, 0.04);
    const car = osc(c, 'sine', f, t, end);
    const mod = osc(c, 'sine', f, t, end), mg = gain(c, 0);
    mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(f * 0.25, t + 0.7);
    mod.connect(mg).connect(car.frequency);
    car.connect(a);
    const tine = osc(c, 'sine', f * 7.1, t, t + 0.25), tg = gain(c, 0);
    tg.gain.setValueAtTime(0.05, t); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    tine.connect(tg).connect(out);
    return end;
  } },
  wurli: { label: 'E-piano (Wurlitzer-stijl)', play(c, out, f, t, len) {
    // Rieterig en wat 'bijterig': FM met lichte vervorming en een snellere tremolo.
    const end = t + len + 0.35;
    const a = gain(c, 0), clip = softClip(c, 2.2), post = gain(c, 0.45);
    clip.connect(post).connect(out);
    a.connect(clip);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(0.5, t + 0.005);
    a.gain.exponentialRampToValueAtTime(0.2, t + 0.35);
    a.gain.setTargetAtTime(0.0001, t + len, 0.1);
    tremolo(c, post, t, end, 5.6, 0.12);
    const car = osc(c, 'triangle', f, t, end);
    const mod = osc(c, 'sine', f, t, end), mg = gain(c, 0);
    mg.gain.setValueAtTime(f * 3.5, t); mg.gain.exponentialRampToValueAtTime(f * 0.6, t + 0.3);
    mod.connect(mg).connect(car.frequency);
    car.connect(a);
    return end;
  } },
  harpsi: { label: 'Klavecimbel', play(c, out, f, t, len) {
    // Getokkeld: helder begin dat snel donkerder wordt; twee registers (8' en 4').
    const end = t + Math.min(len + 0.25, 2) + 0.05;
    const a = gain(c, 0); a.connect(out);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(0.34, t + 0.003);
    a.gain.exponentialRampToValueAtTime(0.07, t + 1.4);
    a.gain.setTargetAtTime(0.0001, t + len, 0.05);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(Math.min(12000, f * 24), t); lp.frequency.exponentialRampToValueAtTime(Math.min(5000, f * 5), t + 0.35);
    lp.connect(a);
    osc(c, 'sawtooth', f, t, end).connect(gain(c, 0.6)).connect(lp);
    const s2 = osc(c, 'sawtooth', f * 2, t, end); s2.detune.value = 4; s2.connect(gain(c, 0.3)).connect(lp);
    return end;
  } },
  organ: { label: 'Orgel', play(c, out, f, t, len) {
    // Trekregisters: een rij zuivere boventonen die blijft klinken zolang de noot duurt.
    const end = t + len + 0.08;
    const a = gain(c, 0); a.connect(out);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(0.26, t + 0.012);
    a.gain.setValueAtTime(0.26, t + len);
    a.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.06);
    const vib = osc(c, 'sine', 6, t, end), vg = gain(c, 4);
    vib.connect(vg);
    [[1, 0.5], [2, 0.4], [3, 0.22], [4, 0.15], [6, 0.08], [8, 0.05]].forEach(([h, v]) => {
      const o = osc(c, 'sine', f * h, t, end); vg.connect(o.detune); o.connect(gain(c, v)).connect(a);
    });
    return end;
  } },
  musicbox: { label: 'Speeldoos', play(c, out, f, t, len) {
    // Een octaaf hoger, met een belachtige (niet-harmonische) boventoon.
    const F = f * 2, end = t + 1.6;
    const a = gain(c, 0); a.connect(out);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(0.3, t + 0.002);
    a.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    osc(c, 'sine', F, t, end).connect(a);
    const b = gain(c, 0); b.connect(out);
    b.gain.setValueAtTime(0.08, t); b.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    osc(c, 'sine', F * 4.07, t, t + 0.45).connect(b);
    osc(c, 'sine', F * 5.43, t, t + 0.45).connect(gain(c, 0.5)).connect(b);
    return end;
  } },
  marimba: { label: 'Marimba', play(c, out, f, t, len) {
    // Houten klank: grondtoon met een snel uitstervende boventoon op vier keer de frequentie.
    const end = t + 0.9;
    const a = gain(c, 0); a.connect(out);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(0.42, t + 0.003);
    a.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    osc(c, 'sine', f, t, end).connect(a);
    const b = gain(c, 0); b.connect(out);
    b.gain.setValueAtTime(0.12, t); b.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc(c, 'sine', f * 4, t, t + 0.15).connect(b);
    return end;
  } }
};

let current = 'piano';
export function setVoice(name) { if (VOICES[name]) current = name; }

function play(idx, len) {
  const c = ac(); if (!c) return;
  VOICES[current].play(c, c.destination, freqOf(idx), c.currentTime + 0.005, Math.max(0.15, len));
}

// Goed: de noot zelf.
export function playRight(idx) { play(idx, 0.9); }

// Afspelen: een toon van een bepaalde lengte (in seconden).
export function playTone(idx, seconds) { play(idx, seconds); }

// Fout: een kort, schurend zoemgeluid (twee lage zaagtanden die net niet samenvallen).
export function playWrong() {
  const c = ac(); if (!c) return;
  const t = c.currentTime;
  const out = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 1100;
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(0.22, t + 0.015);
  out.gain.setValueAtTime(0.22, t + 0.22);
  out.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  lp.connect(out).connect(c.destination);
  [98, 104].forEach(f => {
    const o = c.createOscillator();
    o.type = 'sawtooth'; o.frequency.value = f;
    o.connect(lp); o.start(t); o.stop(t + 0.4);
  });
}

// Metronoomtik: kort en hoog; de eerste tel van de maat iets hoger en harder.
export function playClick(accent = false) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + 0.002, g = c.createGain();
  g.gain.setValueAtTime(accent ? 0.5 : 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  g.connect(c.destination);
  osc(c, 'square', accent ? 1760 : 1320, t, t + 0.06).connect(g);
}

/**
 * SoundOut-implementatie op basis van de synthesizer.
 * @returns {import('../ports/index.js').SoundOut}
 */
export function createSynth() {
  return {
    play: (idx, seconds) => playTone(idx, seconds),
    right: idx => playRight(idx),
    wrong: () => playWrong(),
    click: accent => playClick(accent),
    unlock: () => unlockAudio(),
    reset: force => resetAudio(force),
    setVoice: name => setVoice(name),
    voices: VOICES
  };
}
