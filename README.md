# piano-trainer

Oefenapp voor noten lezen op de piano: elke dag 5 minuten spelen en 5 minuten noten benoemen.

Live: https://tvdv-projects.github.io/piano-trainer/

## Hoe het werkt

- Statische site in `site/`, zonder build-stap. Elke push naar `main` publiceert via GitHub Actions (`.github/workflows/pages.yml`).
- Voortgang staat in `localStorage` onder de sleutel `piano:v1` (zie `site/js/store.js`). Er is geen server of inlog.
- `site/js/music.js`: noten, fases en het tekenen van de notenbalk.
- `site/js/app.js`: navigatie (#training, #spelen, #benoemen, #instellingen), timer, spelen, benoemen, dashboard.
- `site/js/pitch.js`: toonhoogteherkenning via de microfoon (autocorrelatie) en aanslagdetectie: een noot telt alleen bij een nieuwe aanslag (snelle volumestijging), of bij legato als de toon duidelijk verandert.
- `site/js/clefs.js`: omtrekken van de viool- en bassleutel (uit GNU FreeSerif).
- Bij een wijziging aan CSS of JS: verhoog `?v=` in `index.html` en in de imports, zodat browsers de nieuwe versie laden.

## Test van de nootherkenning

```sh
node tests/detector.test.mjs
```

Simuleert lange, herhaalde, legato- en speelgoedkeyboard-noten en controleert hoe vaak een noot geteld wordt.

## Lokaal draaien

```sh
cd site && python3 -m http.server 8000
```

Open daarna http://localhost:8000. De microfoon (fase 2) werkt alleen via https of localhost.

Zie `PLAN.md` voor de keuzes en het executieplan.
