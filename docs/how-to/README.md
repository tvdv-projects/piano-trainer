# How-to's

Deze stappenplannen worden tijdens de ombouw gevuld (zie het uitvoeringsplan in `ARCHITECTURE.md`):

- Een oefening (type of configuratie) toevoegen
- Een les toevoegen aan het leerpad
- Een liedje toevoegen
- Een klank toevoegen
- Een invoerbron toevoegen (bijv. MIDI)
- Een nieuwe versie uitbrengen
- Tests draaien: zie hieronder

## Tests draaien

```sh
python3 tools/smoke.py --shots /tmp/smoke   # rooktest in de browser (34 controles)
node tests/detector.test.mjs                # nootherkenning
```

De rooktest start zelf een lokale server en gebruikt een nep-microfoon. Vereist Playwright (`pip install playwright`) en Chrome/Chromium (`--chrome pad`).
