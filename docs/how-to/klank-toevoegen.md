# Een klank toevoegen

1. Open `site/js/adapters/sound-synth.js` en voeg een item toe aan `VOICES`:
   ```js
   fluit: { label: 'Fluit', play(c, out, f, t, len) {
     // c = AudioContext, out = uitgang, f = frequentie (Hz), t = starttijd, len = duur (s)
     const a = gain(c, 0); a.connect(out);
     a.gain.setValueAtTime(0.0001, t);
     a.gain.exponentialRampToValueAtTime(0.25, t + 0.05);
     a.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.1);
     osc(c, 'sine', f, t, t + len + 0.15).connect(a);
   } },
   ```
   Gebruik de hulpjes `gain`, `osc` en de andere klanken als voorbeeld; houd het volume rond 0,3 zodat klanken even hard zijn.
2. De keuzelijst in Instellingen vult zich vanzelf.
3. Test op de iPhone: Instellingen → Klank → Probeer de klank (ook met de stilteschakelaar aan).
