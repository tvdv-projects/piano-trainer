# Een liedje toevoegen

1. Open `site/js/core/songs.js`.
2. Voeg een regel toe aan `SONGS`:
   ```js
   { id: 'vader-jacob', title: 'Vader Jacob', group: 'Kinderliedjes',
     notes: [28,29,30,28, 28,29,30,28],      // diatonische index: C4 = 28, D4 = 29 … C5 = 35
     dur:   [1,1,1,1, 1,1,1,1] },              // tellen: kwartnoot = 1, halve = 2, achtste = 0.5
   ```
   - `id` uniek, kleine letters. `group` is een bestaande groep of een nieuwe (wordt een kopje in de keuzelijst).
   - Alleen witte toetsen (nog geen kruizen/mollen).
   - Alleen traditionele of rechtenvrije melodieën die je zeker goed kent.
3. `npm test` controleert dat `notes` en `dur` even lang zijn.
4. Bekijk het in de app: Spelen → Liedjes → kies het liedje → Afspelen.
