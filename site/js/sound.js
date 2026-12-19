// Korte geluiden met de Web Audio API. Moet de eerste keer vanuit een tik starten (iOS).
// Let op: op een iPhone met de stilteschakelaar aan kan het geluid wegvallen.
let ctx = null;
function ac() {
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Diatonische index (C4 = 28) naar frequentie.
const SEMI = [0, 2, 4, 5, 7, 9, 11];
export function freqOf(idx) {
  const midi = 12 * (Math.floor(idx / 7) + 1) + SEMI[idx % 7];
  return 440 * 2 ** ((midi - 69) / 12);
}

// Goed: de noot zelf, als een zachte pianoachtige toon.
export function playRight(idx) {
  const c = ac(); if (!c) return;
  const t = c.currentTime, f = freqOf(idx);
  const out = c.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(0.35, t + 0.01);
  out.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
  out.connect(c.destination);
  [[1, 'triangle', 1], [2, 'sine', 0.35], [3, 'sine', 0.12]].forEach(([h, type, g]) => {
    const o = c.createOscillator(), gn = c.createGain();
    o.type = type; o.frequency.value = f * h; gn.gain.value = g;
    o.connect(gn).connect(out); o.start(t); o.stop(t + 1.15);
  });
}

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

// Afspelen: een toon van een bepaalde lengte (in seconden), pianoachtig met uitsterven.
export function playTone(idx, seconds) {
  const c = ac(); if (!c) return;
  const t = c.currentTime, f = freqOf(idx), len = Math.max(0.15, seconds);
  const out = c.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(0.32, t + 0.01);
  out.gain.exponentialRampToValueAtTime(0.12, t + Math.min(0.4, len * 0.6));
  out.gain.setValueAtTime(0.12, t + len * 0.9);
  out.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.08);
  out.connect(c.destination);
  [[1, 'triangle', 1], [2, 'sine', 0.3], [3, 'sine', 0.1]].forEach(([h, type, g]) => {
    const o = c.createOscillator(), gn = c.createGain();
    o.type = type; o.frequency.value = f * h; gn.gain.value = g;
    o.connect(gn).connect(out); o.start(t); o.stop(t + len + 0.1);
  });
}
