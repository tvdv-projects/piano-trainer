# Een les toevoegen aan het leerpad

1. **Inhoud**: voeg in `site/js/core/lessons.js` een les toe aan `LESSONS` met een nieuw, uniek `id`:
   ```js
   { id: 7, title: 'Hele en halve noten', sub: 'Hoe lang duurt een noot?', scenes: [
     { t: 'Tekst van de scène.', staff: { notes: [28, 30], clef: 't' }, seq: [28, 30] },
     { t: 'Nog een scène.', keys: { lo: 28, hi: 35, hl: [28] }, play: [28] }
   ] }
   ```
   Per scène: `t` (tekst, verplicht) en optioneel `staff`/`staff2` (notenbalk: `notes`, `clef`, `labels`, `lineHL`, `spaceHL`, `names`, `noClef`), `keys` (klavier: `lo`, `hi`, `hl`, `hlBlack`, `labels`, `fingers`), `seq` (noten die na elkaar oplichten en klinken) en `play` (akkoord dat samen klinkt).
   Noten met een teken schrijf je als tekst: `'31#'` (F♯), `'34b'` (B♭), `'31n'` (herstellingsteken). Ze werken in `notes`, `hl`, `seq` en `play`; de zwarte toets licht dan op. Een voortekening zet je met `staff.key` (bijv. `['38#']` voor G-groot), optioneel `keyHL: true`.
2. **Plek in het leerpad**: voeg in `site/js/core/path.js` een stap toe aan `PATH`. Regels: `after` (eerst die les), `phase` (vanaf die fase), `days` (aantal oefendagen), `orPhase`. De volgorde in `PATH` is de volgorde in de lijst.
3. **Oefening erbij** (aanrader): zie [oefening-toevoegen.md](oefening-toevoegen.md).
4. Hoort de les bij een deel dat nog "Binnenkort" is? Zet dat deel in `PARTS` op `ready: true` zodra alle lessen klaar zijn.
5. `npm test` controleert dat elke stap in het leerpad een bestaande les is. Draai daarna de rooktest; die telt het aantal lessen, dus pas de verwachting in `tools/smoke.py` aan.
