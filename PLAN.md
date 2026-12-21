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
- Welkomstgids bij het eerste gebruik (wat de app doet, op beginscherm zetten, microfoon); opnieuw te starten in Instellingen.
- Weergave: thema (systeem/licht/donker), gekleurde noten, letters op het schermklavier (geen/C/alle).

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

## Eerst: techniek (leren zonder docent)

Zonder docent bewaakt de app de techniek, zodat er geen verkeerde gewoontes insluipen.

- [x] Uitleg techniek (nieuw, vóór deel 1): handhouding (ronde vingers, ontspannen pols, lage schouders), vingernummers 1–5 en ontspanning
- [ ] Vingerzetting bij de liedjes: vingernummers boven de noten (aan/uit in Instellingen)
- [ ] Wekelijkse techniekcheck: herinnering in de app om je handen te filmen tijdens een liedje en 4 punten te controleren

## Leerpad: de juiste les op het juiste moment

De app bepaalt wat je volgende stap is, zodat je zonder docent toch in een logische volgorde leert.

- [x] Kaart ‘Vandaag’ op het startscherm: één duidelijke volgende stap (een les, een oefening of de dagtraining)
- [x] Regels per les in `path.js` (bijv. `unlock: { after: 'les-3', phase: 3, days: 7, accuracy: 85 }`), zodat het leerpad uitbreidbaar is
- [x] Nieuw-concept-melding (nu: bassleutel): komt in een oefening voor het eerst iets nieuws voor (bassleutel, hulplijn, kruis), dan eerst een korte melding ‘Nieuw: … — bekijk de uitleg (1 min)’
- [ ] Koppeling met fases: een nieuwe fase begint met de bijbehorende les; bij beheersing stelt de app de volgende fase voor (samen met fase 8)
- [x] Oefening per les: na elke les een eigen oefening met doel (bijv. 20 noten goed); pas daarna gaat het leerpad verder
- [x] Herhaling: zwak onderwerp (hulplijnen, bas, kruizen, vioolsleutel) → de les als opfrisser op de kaart Lastige noten (versie 32)
- Startvolgorde: Techniek → Het klavier → De notenbalk → De vioolsleutel → (fase 1–2) Slim lezen → Hulplijnen → (fase 3) De bassleutel → (later) Ritme, zwarte toetsen, harmonie, twee handen

## Eerstvolgende stappen (tablet bij de piano)

Doel: een Android-tablet (bijv. Lenovo Tab M11 of Samsung Galaxy Tab A9+) als vast apparaat bij de digitale piano. Tot die er is, gewoon op de iPhones.

- [ ] Profielen — meerdere gebruikers op één apparaat, elk met eigen naam, kleur, instellingen (fase, kinderstand, klank) en voortgang; profielkeuze bij het openen; back-up per profiel of alles; bestaande voortgang wordt automatisch het eerste profiel (opslag `piano:v1` → `piano:v2`)
- [ ] Tabletweergave — liggend op de muziekstandaard: grote notenbalk, klavier/knoppen ernaast, grote tikdoelen
- [ ] MIDI-koppeling — Web MIDI in Chrome op Android (USB-C naar USB-B kabel naar de piano): exacte toetsen in Note Rush, Spelen en later akkoorden en twee handen; microfoon blijft als reserve. Werkt niet in Safari op iPhone/iPad.
  - Koptelefoonmodus: met MIDI hoort de app wat je speelt, ook als je met een koptelefoon op de piano speelt (de microfoon hoort dan niets).
  - MIDI terug naar de piano: afspelen, Gehoor en de geluiden bij goede antwoorden klinken via de piano zelf, dus ook in je koptelefoon.
  - Ook te gebruiken op iPhone/iPad via de app ‘MIDIWeb Browser’ (Safari zelf ondersteunt geen MIDI).

## Vervolg (afgesproken 19 december)

Volgorde gekozen op wat het snelst richting Bach en Chopin helpt. Na elke fase test Thomas voordat we verdergaan.

- [x] Fase 3 — Praktisch: export/import van voortgang, app op beginscherm (icoon, manifest, offline via service worker)
- [x] Fase 4 — Slimme herhaling (versie 32): statistiek per noot (Benoemen, Note Rush, Spelen, Gehoor), lastige noten vaker (samen ≤ 40%), kaart Lastige noten + Mijn noten, oefening Lastige noten (#lastig), ankerhint bij een fout, ‘Lastig nu’ tijdens het oefenen
  - [ ] Later: ritme meenemen (welke notenwaardes/patronen gaan mis)
- [ ] Fase 5 — Kruizen en mollen (deels: notenmodel, notenbalk en Benoemen kunnen het al, zie Deel 3): zwarte toetsen in alle oefeningen (lezen, spelen, schermklavier, gehoor), Menuet in G (Petzold) als liedje
- [ ] Fase 6 — Ritme: notenwaardes op de notenbalk (hele, halve, kwart, achtste, rusten), metronoom, ritme meetikken
- [ ] Fase 7 — Verder lezen: intervallen (lezen + gehoor), akkoorden (C, F, G, Am), twee notenbalken tegelijk met meer hulplijnen
- [ ] Fase 8 — Motivatie: weekdoel met voortgangsring, mijlpalen; automatisch naar de volgende fase bij beheersing
- [ ] Herinnering — dagelijkse herinnering op de telefoon (via Claude, los van de app)

## Uitleg (filmpjes in de app)

Korte geanimeerde lessen met notenbalk, meebewegend klavier en geluid (`site/js/core/lessons.js`, speler in `site/js/features/lessons.js`). Delen groeien mee met de fases.

- [x] Deel 1 · De basis: het klavier, de notenbalk, de vioolsleutel, de bassleutel, hulplijnen, slim lezen
- [x] Deel 2 · Ritme: maat en maatsoort, notenwaardes, rusten, puntjes en overbindingen, tellen en de metronoom, met een tik-oefening per les
- [x] Deel 3 · Zwarte toetsen en toonsoorten: kruizen/mollen/herstellingstekens, voortekening en toonsoort, toonladders, met een oefening per les (benoemen op het klavier mét zwarte toetsen)
- [ ] Deel 4 · Harmonie (bij fase 7): intervallen, akkoorden
- [ ] Deel 5 · Echt spelen: vingerzetting, twee handen, dynamiek, articulatie, herhalingstekens en tempo, het pedaal, versieringen

## Werkwijze

Elke dag een paar onderdelen uit het plan toevoegen; na elke stap testen op de iPhone.

## Later (optioneel)


- Synchroniseren tussen apparaten via een privé-gist of een inlog.

## Talen
- [x] Engels naast Nederlands (versie 35): alle schermen, meldingen, lessen en hints. Automatisch volgens het apparaat, per profiel te kiezen in Instellingen › Weergave.
