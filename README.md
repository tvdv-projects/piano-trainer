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
- Nieuwe versie uitbrengen: verhoog op dezelfde waarde `APP_VERSION` (`site/js/app.js`), `site/version.json` en `?v=` in `index.html` en de imports. De app vergelijkt `version.json` met `APP_VERSION` en toont dan ‘Bijwerken’.

## Offline en beginscherm

- `site/manifest.webmanifest` en `site/icons/`: app-naam en iconen voor ‘Zet op beginscherm’.
- `site/sw.js`: service worker. HTML komt eerst van het netwerk (updates direct zichtbaar), de rest uit de cache. Verhoog `CACHE` alleen als de lijst `SHELL` verandert.
- Let op: op de iPhone heeft de app op het beginscherm een eigen opslag, los van Safari. Gebruik de back-up in Instellingen om voortgang over te zetten.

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

Zie `PLAN.md` voor de functionele planning, `ARCHITECTURE.md` voor de opbouw van de code en `docs/` voor besluiten, datamodel en stappenplannen.
