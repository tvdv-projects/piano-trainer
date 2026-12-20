// Poorten: de contracten tussen de app en de buitenwereld. Alleen JSDoc-typen, geen code.
// Een adapter (map adapters/) implementeert een poort. Zie docs/adr/0003-poorten-en-adapters.md.

/**
 * NoteInput: alles wat noten kan horen of ontvangen (microfoon, later MIDI).
 * @typedef {object} NoteInput
 * @property {() => Promise<void>} start   Starten (vanuit een tik; kan een toestemmingsvraag tonen).
 * @property {() => void} stop
 * @property {(s: number) => void} [setSensitivity]  0–1, alleen voor de microfoon.
 * Callbacks bij het maken: onNote(midi) voor een nieuwe aanslag, onHear(midi|null) voor wat er nu klinkt.
 */

/**
 * SoundOut: geluid maken.
 * @typedef {object} SoundOut
 * @property {(idx: number, seconds: number) => void} play  Witte toets (diatonische index) laten klinken.
 * @property {(idx: number) => void} right   Geluid bij een goed antwoord.
 * @property {() => void} wrong              Geluid bij een fout antwoord.
 * @property {(accent?: boolean) => void} click  Metronoomtik (accent = eerste tel).
 * @property {() => void} unlock             Geluid vrijgeven; aanroepen vanuit een tik (iOS).
 * @property {(force?: boolean) => void} [reset]  Audiocontext sluiten (vastgelopen, of vóór de microfoon).
 * @property {(name: string) => void} setVoice
 * @property {Record<string, {label: string}>} voices
 */

/**
 * Storage: sleutel-waardeopslag met tekst.
 * @typedef {object} Storage
 * @property {(key: string) => string|null} get
 * @property {(key: string, value: string) => void} set
 * @property {() => void} persist  Vraag om blijvende opslag (best effort).
 */

export {};
