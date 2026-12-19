# Een invoerbron toevoegen (bijv. MIDI)

Een invoerbron implementeert de `NoteInput`-poort (`site/js/ports/index.js`): `start()`, `stop()` en de callbacks `onNote(midi)` (nieuwe aanslag) en `onHear(midi|null)` (wat er nu klinkt).

## MIDI (gepland voor de tablet bij de piano)

1. Maak `site/js/adapters/input-midi.js`:
   ```js
   /** @implements {import('../ports/index.js').NoteInput} */
   export class MidiInput {
     constructor({ onNote, onHear }) { this.onNote = onNote; this.onHear = onHear; this.access = null; }
     async start() {
       this.access = await navigator.requestMIDIAccess();
       const listen = port => { port.onmidimessage = e => {
         const [st, note, vel] = e.data, cmd = st & 0xf0;
         if (cmd === 0x90 && vel > 0) { this.onNote(note); this.onHear(note); }
         else if (cmd === 0x80 || (cmd === 0x90 && vel === 0)) this.onHear(null);
       }; };
       this.access.inputs.forEach(listen);
       this.access.onstatechange = e => { if (e.port.type === 'input' && e.port.state === 'connected') listen(e.port); };
     }
     stop() { this.access?.inputs.forEach(p => { p.onmidimessage = null; }); this.access = null; }
   }
   ```
2. In `features/practice/play.js`: in `toggleMic` kiezen tussen `MicInput` en `MidiInput` (instelling `input: 'mic' | 'midi'`), of beter: `main.js` geeft een fabriek `ctx.createInput(callbacks)` mee, zodat `play.js` geen adapter meer kent.
3. Instelling toevoegen (zie [instelling-toevoegen.md](instelling-toevoegen.md)).
4. Let op: Web MIDI werkt in Chrome (Android, desktop), **niet** in Safari op iPhone/iPad.

Bij MIDI zijn de zwarte toetsen ook bekend; `letterOf(midi)` geeft dan `null`, wat in de huidige oefeningen als fout telt.
