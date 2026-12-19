# Een oefening toevoegen

## Oefening bij een les (configuratie, geen code)

Voeg in `site/js/core/practice.js` een regel toe met het `id` van de les:

```js
7: { mode: 'name', ranges: [['t', 28, 35]], goal: 20, piano: false, hint: 'Korte tip boven de oefening.' }
```

- `mode`: `'name'` (benoemen), `'play'` (spelen in regels) of `'rush'` (losse noten spelen).
- `ranges`: lijst van `[sleutel, laagste, hoogste]`; sleutel `'t'` (viool) of `'b'` (bas).
- `goal`: aantal goede noten tot de oefening klaar is.
- `piano: true`: antwoorden op het schermklavier (alleen bij `name`).

De route `#oefen-7`, de kaart "Volgende stap" en de link aan het eind van de les werken dan vanzelf.

## Nieuw oefeningstype (code)

Bijvoorbeeld "intervallen":

1. Maak `site/js/features/practice/interval.js` naar het voorbeeld van `ear.js`: een `setupX()` die knoppen koppelt, een `nextX()` en een `answerX()`. Gebruik `S`, `settings()`, `pickRange()`, `activity()` en `oefenHit()` uit `shared.js`, en `S.ctx.sound` / `S.ctx.session` voor geluid en opslag.
2. Voeg een paneel toe in `index.html` binnen `vPractice` (zoals `pEar`) en stijl in `site/css/practice.css`.
3. In `features/practice/index.js`: route toevoegen aan `FREE` (bijv. `intervallen: 'interval'`), `setupInterval()` aanroepen in `setup`.
4. In `features/practice/training.js` → `showBlock`: het paneel tonen/verbergen.
5. Label in `LABEL` (`shared.js`), tijd telt vanzelf mee onder de `mode`-naam. Wil je het in het dashboard, voeg de naam toe aan `ACTIVITIES` in `core/stats.js`.
6. Tegel op het beginscherm in `index.html` met `href="#intervallen"`.
7. Rooktest uitbreiden in `tools/smoke.py`.
