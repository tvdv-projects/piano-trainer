// Toonhoogteherkenning via de microfoon (Web Audio API).
// Werkt alleen via https of localhost, en de start moet vanuit een tik komen (iOS).

export const NAMES12 = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
// Halve toon (0–11) naar notennaam-index 0–6 (C–B); kruizen geven null.
const NATURAL = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
export const letterOf = midi => NATURAL[((midi % 12) + 12) % 12] ?? null;
export const freqToMidi = f => Math.round(69 + 12 * Math.log2(f / 440));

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

// Luistert naar de microfoon en meldt een noot zodra die een paar metingen stabiel is.
// Na een melding moet de toon eerst wegsterven (of veranderen) voordat dezelfde noot weer telt.
export class Listener {
  constructor({ onNote, onHear, sensitivity = 0.5 }) {
    this.onNote = onNote;
    this.onHear = onHear;
    this.setSensitivity(sensitivity);
    this.running = false;
  }
  setSensitivity(s) {
    // 0 = ongevoelig (alleen hard spelen), 1 = heel gevoelig. Midden: 0,01.
    this.threshold = 0.02 - 0.019 * Math.max(0, Math.min(1, s));
  }
  async start() {
    // iOS: het audiosysteem moet direct in de tik starten, vóór de eerste await.
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new Ctx();
    const resumed = this.ctx.resume();
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
    } catch (e) {
      this.ctx.close();
      throw e;
    }
    await resumed;
    const src = this.ctx.createMediaStreamSource(this.stream);
    this.an = this.ctx.createAnalyser();
    this.an.fftSize = 2048;
    this.an.smoothingTimeConstant = 0.6;
    // Safari verwerkt alleen nodes die (via een stille versterker) aan de uitgang hangen.
    const mute = this.ctx.createGain();
    mute.gain.value = 0;
    src.connect(this.an);
    this.an.connect(mute).connect(this.ctx.destination);
    this.buf = new Float32Array(this.an.fftSize);
    this.freqBuf = new Uint8Array(this.an.frequencyBinCount);
    this.last = null; this.count = 0; this.armed = true; this.quiet = 0;
    this.level = 0; this.freq = 0; this.midi = null;
    this.running = true;
    this.timer = setInterval(() => this.step(), 50);
  }
  step() {
    if (!this.running) return;
    if (this.ctx.state !== 'running') this.ctx.resume();
    this.an.getFloatTimeDomainData(this.buf);
    const { f, rms } = detectPitch(this.buf, this.ctx.sampleRate);
    this.level = rms; this.freq = f;
    const loud = rms >= this.threshold && f > 0;
    if (!loud) {
      if (++this.quiet >= 2) { this.armed = true; this.last = null; this.count = 0; this.midi = null; this.onHear?.(null); }
      return;
    }
    this.quiet = 0;
    const midi = freqToMidi(f);
    this.midi = midi;
    if (midi === this.last) this.count++;
    else {
      if (this.last !== null && this.count >= 3) this.armed = true; // andere toon: opnieuw scherp
      this.last = midi; this.count = 1;
    }
    if (this.count >= 3) {
      this.onHear?.(midi);
      if (this.armed && this.count === 3) { this.armed = false; this.onNote?.(midi); }
    }
  }
  // Spectrum voor het paneel (0–255 per frequentieband).
  spectrum() { this.an.getByteFrequencyData(this.freqBuf); return this.freqBuf; }
  stop() {
    this.running = false;
    clearInterval(this.timer);
    this.stream?.getTracks().forEach(t => t.stop());
    this.ctx?.close();
  }
}
