# Architectuur — piano-trainer

> Status: **plan** voor de ombouw op branch `refactor/architecture`. Dit document beschrijft de doelarchitectuur; na de ombouw beschrijft het de werkelijke situatie.

## Doelen

1. **Aanpasbaar** — nieuwe oefeningen, lessen, liedjes, klanken en invoerbronnen toevoegen zonder bestaande code te wijzigen.
2. **Lichtvoetig** — geen framework, geen build-stap, geen runtime-afhankelijkheden (zie [ADR 0001](docs/adr/0001-geen-framework-geen-build.md)).
3. **Toekomstbestendig** — voorbereid op profielen, MIDI (in en uit), ritme/notenwaardes, zwarte toetsen en synchronisatie.
4. **Betrouwbaar** — pure logica volledig getest; rooktest voor alle schermen; typecontrole in CI.
5. **Begrijpelijk** — vaste laagindeling, kleine modules, documentatie per onderdeel.

## Huidige situatie (versie 25)

- `js/app.js` (± 800 regels) bevat navigatie, alle oefeningen, opslag, dashboard en instellingen; 58 functies, ruim 100 directe DOM-verwijzingen en gedeelde muteerbare toestand.
- Oefeningen roepen microfoon, geluid en `localStorage` rechtstreeks aan.
- `index.html` bevat alle schermen.
- Het versienummer staat op vijf plekken.
- Alleen de nootherkenning heeft tests.

## Laagindeling

```
site/
  index.html            Kale schil: laadt main.js en de basisstijl
  js/
    main.js             Samenstellingspunt (composition root)
    core/               Pure domeinlogica — geen DOM, geen browser-API's
      note.js           Notenmodel: stamtoon, verhoging, octaaf, duur
      ranges.js         Fases en bereiken
      songs.js          Liedjes (noten + duur)
      lessons/          Lesinhoud (per les een bestand)
      path.js           Leerpad: regels en volgende stap
      stats.js          Dagen op rij, gemiddelden, nauwkeurigheid
      backup.js         Export, import en samenvoegen
    ports/              Interfaces (JSDoc-typedefs)
      note-input.js     NoteInput { start, stop, onNote }
      sound-out.js      SoundOut { play(note, duur), feedback(soort) }
      storage.js        Storage { load, save }
    adapters/
      input/            mic.js, midi.js (later), touch.js
      sound/            synth.js (Web Audio), midi-out.js (later)
      storage/          local.js (localStorage), later gist.js
    state/
      store.js          Kleine store: state, acties, abonneren
      repository.js     Profielen, schema, migraties
      migrations.js     v1 → v2 → …
    ui/
      router.js         Hash-router met register
      staff.js          Notenbalk tekenen
      keyboard.js       Schermklavier
      components.js     Knoppen, voortgangsbalk, kaart, melding
    features/           Eén map per functie, met eigen sjabloon en stijl
      dashboard/ training/ rush/ play/ name/ ear/
      lessons/ practice/ onboarding/ settings/ update/ install/
  css/
    tokens.css          Kleuren, maten, typografie (licht/donker)
    base.css            Basis en layout
    components.css      Gedeelde componenten
```

### Afhankelijkheidsregels

```
features  →  ui, state, ports (via context), core
ui        →  core
state     →  core, ports (Storage)
adapters  →  ports (implementeren ze)
core      →  niets
main.js   →  alles (bouwt en verbindt)
```

- `core` is puur en volledig testbaar in Node.
- Features importeren **nooit** een adapter; ze krijgen services via `ctx`.
- Features praten niet rechtstreeks met elkaar; alleen via de store of de router.

## Kernconcepten

### Context (dependency injection)

`main.js` bouwt één context en geeft die aan elke feature:

```js
/** @typedef {{
 *   store: Store, repo: Repository, router: Router,
 *   input: NoteInputManager,   // kiest mic / MIDI / aantikken
 *   sound: SoundOut,           // synth of MIDI-uit
 *   clock: Clock
 * }} Ctx */
```

### Feature-contract

```js
/** @typedef {{
 *   id: string,
 *   route: string | RegExp,          // bijv. 'benoemen' of /^les-(\d+)$/
 *   title: (params) => string,
 *   mount: (el: HTMLElement, ctx: Ctx, params) => void,
 *   unmount?: () => void
 * }} Feature */
```

Nieuw scherm = nieuwe map in `features/` + één regel in het register. De router hoeft niet te veranderen (Open/Closed).

### Oefeningen als configuratie

Note Rush, Spelen, Benoemen en Gehoor zijn **oefeningstypes**. Een concrete oefening is configuratie:

```js
{ type: 'name', ranges: [['t', 28, 32]], goal: 20, input: 'piano' }
```

De dagtraining, de oefening bij een les en vrij oefenen gebruiken dezelfde types met andere configuratie. Dat vervangt de huidige ‘override’-constructie.

### Invoer en geluid (poorten en adapters)

- `NoteInput` levert genormaliseerde gebeurtenissen `{ midi, velocity, source, time }`.
- Adapters: `MicInput` (huidige toonhoogteherkenning), `TouchInput` (knoppen en schermklavier), later `MidiInput` (Web MIDI).
- `SoundOut`: `SynthOut` (huidige klanken), later `MidiOut` (geluid via de piano, ook in de koptelefoon).
- Alle implementaties zijn onderling uitwisselbaar (Liskov).

### Data en migraties

Schema v2 (zie `docs/data-model.md`):

```json
{
  "schema": 2,
  "activeProfile": "p1",
  "profiles": {
    "p1": { "name": "Thomas", "color": "#ef4a35",
            "settings": {}, "days": {}, "lessons": [], "practiced": [], "noteStats": {} }
  }
}
```

Migratie v1 → v2 zet de huidige voortgang om naar het eerste profiel. Migraties zijn genummerd, getest en idempotent.

## Kwaliteit

- **Unittests**: `node --test` (ingebouwd, geen afhankelijkheden) voor `core`, `state` en de nootherkenning.
- **Rooktest**: één script dat alle schermen in een browser doorloopt (lokaal en in CI).
- **Typecontrole**: JSDoc + `// @ts-check`, gecontroleerd met `tsc --noEmit` in een GitHub Action.
- **Release**: `node tools/release.mjs` verhoogt de versie op één plek en werkt cache-busting en `CHANGELOG.md` bij.

## Uitvoeringsplan

Elke stap is afgerond, getest en gedocumenteerd voordat de volgende begint. Alles gebeurt op `refactor/architecture`; `main` (de live app) blijft ongewijzigd tot de samenvoeging.

| Stap | Inhoud | Klaar als |
|---|---|---|
| 0 | Plan en documentatie (dit document, ADR's, how-to's) | Akkoord van Thomas |
| 1 | Vangnet: rooktest voor alle huidige stromen | Rooktest slaagt op versie 25 |
| 2 | Structuur: mappen, `main.js`, releasescript, CI (tests + typecontrole) | App werkt identiek |
| 3 | Core: pure logica uit `app.js` halen, met unittests | Tests groen |
| 4 | State: store, repository, schema v2 + migratie | Migratie getest op echte v1-data |
| 5 | Poorten en adapters: geluid, microfoon, aantikken, opslag; MIDI-adapter als stub | Oefeningen gebruiken alleen poorten |
| 6 | UI-kit: notenbalk, klavier, componenten | Geen dubbele tekencode meer |
| 7 | Features: `app.js` opsplitsen, router met register, sjablonen per feature | `app.js` bestaat niet meer |
| 8 | CSS: tokens, basis, componenten, per feature | Visueel gelijk (screenshots) |
| 9 | Opruimen, documentatie bijwerken, volledige vergelijkingstest, samenvoegen | Rooktest + unittests groen; Thomas test |

## Documentatie

- `ARCHITECTURE.md` — dit document
- `docs/adr/` — architectuurbesluiten
- `docs/data-model.md` — opslag, schema's en migraties
- `docs/how-to/` — stappenplannen (oefening, les, liedje, klank, invoerbron toevoegen; release; tests)
- `CHANGELOG.md` — wijzigingen per versie
- JSDoc in de code bij elke publieke functie en interface
