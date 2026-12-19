# piano-trainer

Oefenapp voor noten lezen op de piano: elke dag 5 minuten spelen en 5 minuten noten benoemen.

Live: https://tvdv-projects.github.io/piano-trainer/

## Hoe het werkt

- Statische site in `site/`, zonder build-stap. Elke push naar `main` publiceert via GitHub Actions (`.github/workflows/pages.yml`).
- Voortgang staat op het apparaat in `localStorage` onder `piano:v2` (profielen; zie `docs/data-model.md`). Er is geen server of inlog.
- Code: gewone ES-modules in lagen: `core/` (pure logica, getest), `state/` (opslag en migraties), `adapters/` (geluid, microfoon, opslag), `ui/` (notenbalk, klavier), `features/` (de schermen) en `main.js` als startpunt. Uitleg in [ARCHITECTURE.md](ARCHITECTURE.md).
- Stappenplannen (liedje, les, oefening, klank, MIDI, instelling, release): [docs/how-to](docs/how-to/README.md).
- Tests: `npm test` (unittests) en `python3 tools/smoke.py` (rooktest in Chrome).
- Nieuwe versie: `node tools/release.mjs "omschrijving"` werkt alle versienummers en de changelog bij. De app vergelijkt `version.json` met `APP_VERSION` en toont dan ‘Bijwerken’.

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
