# Tekst toevoegen of vertalen

De app is Nederlands en Engels. Nederlands is de brontaal: de Nederlandse tekst is zelf de sleutel.

- **In JavaScript:** schrijf `t('Nederlandse tekst')` (uit `core/i18n.js`). Met invulwaarden: `t('Vandaag {n} van {m} goed', { n, m })`. Roep `t()` aan op het moment van tonen, niet bij het laden van een module.
- **In index.html:** schrijf gewoon Nederlands. `ui/i18n-dom.js` vertaalt bij het starten elk tekststuk en de attributen `aria-label`, `placeholder` en `title`.
- **Engelse tekst:** zet hem in `i18n/en.js`. Lesteksten, oefenhints, titels van delen en liedjes staan in `i18n/lessons.en.js` (per les evenveel scènes als in `core/lessons.js`).
- **Tekst via een variabele** (een label uit een tabel): zet de Nederlandse tekst in `INDIRECT` in `i18n/lessons.en.js`, zodat de controle hem kent.
- **Controle:** `node tools/i18n-check.mjs` (zit ook in `npm test`) meldt ontbrekende vertalingen. De rooktest kijkt of de Engelse schermen geen Nederlandse woorden meer tonen.

De taal staat per profiel in `settings.lang`: `auto` (Nederlands op een Nederlandstalig apparaat, anders Engels), `nl` of `en`. Wisselen laadt de app opnieuw.
