import { NoteDetector } from '../core/pitch-detect.js?v=34';

// Microfoon-adapter voor de NoteInput-poort: luistert via Web Audio en meldt noten via de NoteDetector.
// Werkt alleen via https of localhost, en start() moet vanuit een tik worden aangeroepen (iOS).
/** @implements {import('../ports/index.js').NoteInput} */
export class MicInput {
  constructor({ onNote, onHear, onSilent, sensitivity = 0.5 }) {
    this.onNote = onNote;
    this.onHear = onHear;
    this.onSilent = onSilent; // de microfoon geeft alleen digitale stilte (iOS-fout); wordt één keer gemeld
    this.det = new NoteDetector();
    this.setSensitivity(sensitivity);
    this.running = false;
  }
  setSensitivity(s) {
    // 0 = ongevoelig (alleen hard spelen), 1 = heel gevoelig. Midden: 0,01.
    this.threshold = 0.02 - 0.019 * Math.max(0, Math.min(1, s));
    this.det.threshold = this.threshold;
  }
  get level() { return this.det.level; }
  get freq() { return this.det.freq; }
  get midi() { return this.det.midi; }
  async start() {
    // iOS: het audiosysteem moet direct in de tik starten, vóór de eerste await.
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) {}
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
    this.running = true;
    this.lastHear = undefined;
    this.zeroSince = null; this.silentSent = false;
    // iOS kan het spoor dempen of beëindigen (onderbreking, achtergrond).
    this.stream.getAudioTracks().forEach(t => { t.onended = () => this.silent(); });
    this.timer = setInterval(() => this.step(), 20);
  }
  step() {
    if (!this.running) return;
    if (this.ctx.state !== 'running') this.ctx.resume();
    this.an.getFloatTimeDomainData(this.buf);
    // Een echte microfoon ruist altijd een beetje. Precies 0 is langer dan 1,5 s: er komt niets binnen.
    let peak = 0; for (let i = 0; i < this.buf.length; i += 8) { const v = Math.abs(this.buf[i]); if (v > peak) peak = v; }
    const now = performance.now();
    if (peak === 0) { this.zeroSince ??= now; if (now - this.zeroSince > 1500) this.silent(); } else this.zeroSince = null;
    const note = this.det.push(this.buf, this.ctx.sampleRate, performance.now());
    const m = this.det.midi;
    if (m !== this.lastHear) { this.lastHear = m; this.onHear?.(m); }
    if (note !== null) this.onNote?.(note);
  }
  silent() { if (!this.silentSent && this.running) { this.silentSent = true; this.onSilent?.(); } }
  // Spectrum voor het paneel (0–255 per frequentieband).
  spectrum() { this.an.getByteFrequencyData(this.freqBuf); return this.freqBuf; }
  stop() {
    this.running = false;
    clearInterval(this.timer);
    this.stream?.getTracks().forEach(t => t.stop());
    this.ctx?.close();
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  }
}
