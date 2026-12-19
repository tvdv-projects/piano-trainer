# piano-trainer

Oefenapp voor noten lezen op de piano: elke dag 5 minuten spelen en 5 minuten noten benoemen.

Live: https://tvdv-projects.github.io/piano-trainer/

## Hoe het werkt

- Statische site in `site/`, zonder build-stap. Elke push naar `main` publiceert via GitHub Actions (`.github/workflows/pages.yml`).
- Voortgang staat in `localStorage` onder de sleutel `piano:v1` (zie `site/js/store.js`). Er is geen server of inlog.
- `site/js/music.js`: noten, fases en het tekenen van de notenbalk.
- `site/js/app.js`: timer, spelen, benoemen, instellingen en statistieken.

## Lokaal draaien

```sh
cd site && python3 -m http.server 8000
```

Open daarna http://localhost:8000. De microfoon (fase 2) werkt alleen via https of localhost.

Zie `PLAN.md` voor de keuzes en het executieplan.
