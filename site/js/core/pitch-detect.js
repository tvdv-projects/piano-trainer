// Toonhoogteherkenning en aanslagdetectie (puur: werkt op een buffer met samples, geen browser-API's).
// Getest in tests/detector.test.mjs.
import { freqToMidi } from './note.js?v=29';

// Genormaliseerde autocorrelatie. Geeft { f, rms, clarity }, f = 0 als er geen duidelijke toon is.
export function detectPitch(buf, sr) {
  const n = buf.length;
  let rms = 0;
  for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / n);
  const minLag = Math.max(2, Math.floor(sr / 1500));
  const maxLag = Math.min(Math.floor(sr / 60), n >> 1);
  const W = n - maxLag - 1;
  const r = new Float32Array(maxLag + 2);
  let best = -1;
  for (let lag = minLag; lag <= maxLag + 1; lag++) {
    let s = 0, e0 = 0, e1 = 0;
    for (let i = 0; i < W; i++) {
      const a = buf[i], b = buf[i + lag];
      s += a * b; e0 += a * a; e1 += b * b;
    }
    r[lag] = e0 + e1 > 0 ? (2 * s) / (e0 + e1) : 0;
    if (lag <= maxLag && r[lag] > best) best = r[lag];
  }
  if (best < 0.6) return { f: 0, rms, clarity: best };
  // Eerste piek die bijna zo hoog is als de hoogste: voorkomt octaaffouten.
  for (let lag = minLag + 1; lag < maxLag; lag++) {
    const a = r[lag - 1], b = r[lag], c = r[lag + 1];
    if (b >= 0.9 * best && b >= a && b >= c) {
      const den = a - 2 * b + c;
      const shift = den ? (a - c) / (2 * den) : 0;
      return { f: sr / (lag + shift), rms, clarity: b };
    }
  }
  return { f: 0, rms, clarity: best };
}

// Herkent aanslagen: een noot telt alleen bij een duidelijke, snelle stijging van het volume
// (de transient). Daarna wordt kort gekeken welke toon het is. Een lang aangehouden of
// wegstervende noot telt zo maar één keer; een herhaalde noot telt bij de nieuwe aanslag.
export class NoteDetector {
  constructor() {
    this.threshold = 0.01;
    this.env = [];          // volume van de laatste metingen
    this.pending = false;   // aanslag gezien, toon nog niet bepaald
    this.pendingAt = 0;
    this.lastOnset = -1e9;
    this.cand = null; this.candCount = 0;
    this.level = 0; this.freq = 0; this.midi = null;
  }
  // frame: recente samples; now: tijd in ms. Geeft een MIDI-nummer terug als er een noot geteld wordt.
  push(frame, sr, now) {
    // Volume over het nieuwste stuk (ongeveer 20 ms) voor een scherpe aanslagdetectie.
    const n = frame.length, tail = Math.min(n, Math.round(sr * 0.02));
    let e = 0;
    for (let i = n - tail; i < n; i++) e += frame[i] * frame[i];
    const rms = Math.sqrt(e / tail);
    this.level = rms;
    // Laagste volume in de afgelopen ~200 ms (zonder de huidige meting).
    const past = this.env.filter(p => now - p.t <= 200 && now - p.t > 0);
    const floor = past.length ? Math.min(...past.map(p => p.v)) : 0;
    this.env.push({ t: now, v: rms });
    while (this.env.length && now - this.env[0].t > 400) this.env.shift();

    const prev = this.prevRms ?? 0;
    this.prevRms = rms;
    // Aanslag: luid genoeg, flink boven het recente minimum én nu nog snel stijgend.
    const onset = rms >= this.threshold
      && rms > floor * 1.8 + this.threshold * 0.3
      && rms > prev * 1.25
      && now - this.lastOnset > 120;
    if (onset) {
      this.pending = true; this.pendingAt = now; this.lastOnset = now;
      this.cand = null; this.candCount = 0;
    }
    // Toonhoogte alleen bepalen als het nodig is (na een aanslag) of af en toe voor de weergave.
    if (!this.pending && (now - (this.lastPitchAt || 0) < 90)) return null;
    this.lastPitchAt = now;
    const { f } = detectPitch(frame, sr);
    this.freq = f;
    this.midi = f > 0 && rms >= this.threshold * 0.5 ? freqToMidi(f) : null;
    if (!this.pending) {
      // Legato: zonder nieuwe aanslag een duidelijk andere toon die blijft staan, telt ook.
      // (octaafsprongen van dezelfde noot tellen niet: die zijn vaak een meetfout)
      if (this.midi !== null && (this.lastNote == null || (this.midi - this.lastNote) % 12 !== 0) && rms >= this.threshold) {
        if (this.midi === this.legCand) this.legCount++; else { this.legCand = this.midi; this.legCount = 1; }
        if (this.legCount >= 3) { this.legCount = 0; this.lastNote = this.midi; return this.midi; }
      } else this.legCount = 0;
      return null;
    }
    if (now - this.pendingAt > 450) { this.pending = false; return null; } // geen duidelijke toon gevonden
    if (this.midi === null) return null;
    if (this.midi === this.cand) this.candCount++; else { this.cand = this.midi; this.candCount = 1; }
    if (this.candCount >= 2) { this.pending = false; this.lastNote = this.midi; this.legCount = 0; return this.midi; }
    return null;
  }
}

