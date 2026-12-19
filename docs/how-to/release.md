# Een nieuwe versie uitbrengen

1. Tests: `npm test` en `python3 tools/smoke.py`.
2. Versie ophogen: `node tools/release.mjs "Korte omschrijving voor de changelog"`.
   Dit werkt bij: `site/version.json`, `APP_VERSION` in `site/js/app/version.js`, alle `?v=N` in `site/` en `CHANGELOG.md`.
3. Controleren: `node tools/release.mjs --check`.
4. Committen en pushen naar `main`. GitHub Actions zet `site/` op GitHub Pages.
5. Op de telefoon: de app toont een rode balk "Versie N is beschikbaar", of Instellingen → Zoek naar update.

De service worker (`site/sw.js`) hoeft niet mee te veranderen: de pagina komt altijd eerst van het netwerk en alle bestanden hebben per versie een nieuwe URL.
