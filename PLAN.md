# Plan: piano-trainer

Een eenvoudige oefenapp voor noten lezen op de piano: elke dag 5 minuten spelen en 5 minuten noten benoemen.

## Beslissingen

- Statische web-app, gehost op GitHub Pages (`tvdv-projects.github.io/piano-trainer`).
- Geen inlog en geen database. Elk apparaat bewaart zijn eigen voortgang in `localStorage`.
- Alle opslagsleutels beginnen met `piano:`, omdat alle Pages-sites van tvdv-projects dezelfde opslag delen (bijvoorbeeld met Still-water).
- De data heeft een versienummer, zodat synchronisatie of een inlog later toegevoegd kan worden.
- Export en import als JSON-tekst voor back-up en overzetten naar een ander apparaat.
- Iedereen met de link kan de app gebruiken; er wordt niets van gebruikers buiten hun eigen apparaat bewaard.

## Functies

- Dagtraining (15 min): Note Rush, Spelen en Benoemen, elk 5 minuten; gaat vanzelf door naar het volgende blok.
- Spelen: willekeurige regels of liedjes (klassiek, feest, kinderliedjes; alleen vrij van rechten); luisteren via de microfoon of zelf controleren.
- Afspelen: liedje of regel laten horen, met de huidige noot gemarkeerd; terugspoelen (begin, vorige, volgende regel).
- Benoemen: één noot, antwoorden met notennamen of op een schermklavier (exacte toets); geluid bij goed (de noot) en fout (zoemer).
- Gehoor: de app speelt een noot (eerst een C als referentie, instelbaar) en je kiest de naam; daarna verschijnt de noot op de notenbalk.
- Fases:
  1. Week 1–2: vioolsleutel, middelste C tot G
  2. Week 3–4: vioolsleutel, middelste C tot C erboven
  3. Week 5–6: bassleutel, lage G tot middelste C
  4. Week 7–8: beide sleutels door elkaar
- Kinderstand: grote knoppen, alleen C tot G, vrolijke feedback.
- Dagen op rij en een overzicht van de laatste 14 dagen.

## Data (`piano:v1`)

```json
{
  "version": 1,
  "settings": { "phase": "1", "kid": false, "sensitivity": 0.5 },
  "days": { "2026-12-19": { "play": 300, "name": 300, "correct": 42, "total": 50, "avgMs": 1800 } }
}
```

## Executieplan

- [x] Fase 0 — Repo aanmaken, Claude toegang geven, Pages op GitHub Actions (Thomas)
- [x] Fase 1 — Basis: timer, benoemen, spelen met zelfcontrole, fases, kinderstand, dagen op rij
  - Test (Thomas): een volledige sessie op de iPhone
- [x] Fase 1b — Startmenu (Dagtraining, Spelen, Benoemen), instellingenpagina, dashboard, echte sleutels, nieuwe vormgeving
- [x] Fase 2 — Luisteren via de microfoon: toonhoogteherkenning, toestemming, gevoeligheid, Note Rush-stand (losse noten met tijd)
  - Test (Thomas): spelen op het kinderkeyboard, gevoeligheid samen bijstellen
- [ ] Fase 3 — Export/import en afronden
  - Test (Thomas): voortgang overzetten naar een ander apparaat

## Vervolg (afgesproken 19 december)

Volgorde gekozen op wat het snelst richting Bach en Chopin helpt. Na elke fase test Thomas voordat we verdergaan.

- [ ] Fase 3 — Praktisch: export/import van voortgang, app op beginscherm (icoon, manifest, offline via service worker)
- [ ] Fase 4 — Slimme herhaling: statistiek per noot, lastige noten vaker, overzicht per noot op het dashboard
- [ ] Fase 5 — Kruizen en mollen: zwarte toetsen in alle oefeningen (lezen, spelen, schermklavier, gehoor), Menuet in G (Petzold) als liedje
- [ ] Fase 6 — Ritme: notenwaardes op de notenbalk (hele, halve, kwart, achtste, rusten), metronoom, ritme meetikken
- [ ] Fase 7 — Verder lezen: intervallen (lezen + gehoor), akkoorden (C, F, G, Am), twee notenbalken tegelijk met meer hulplijnen
- [ ] Fase 8 — Motivatie: weekdoel met voortgangsring, mijlpalen; automatisch naar de volgende fase bij beheersing
- [ ] Herinnering — dagelijkse herinnering op de telefoon (via Claude, los van de app)

## Later (optioneel)


- Synchroniseren tussen apparaten via een privé-gist of een inlog.
