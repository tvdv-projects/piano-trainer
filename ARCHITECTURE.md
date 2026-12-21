# Architectuur — piano-trainer

> Status: **gerealiseerd** in versie 26 (branch `refactor/architecture`). Dit document beschrijft hoe de app nu in elkaar zit. Afwijkingen van het oorspronkelijke plan staan onderaan.

## Doelen

1. **Aanpasbaar**: nieuwe oefeningen, lessen, liedjes, klanken en invoerbronnen toevoegen zonder veel bestaande code te raken.
2. **Lichtvoetig**: geen framework, geen build-stap en geen runtime-afhankelijkheden (zie [ADR 0001](docs/adr/0001-geen-framework-geen-build.md)).
3. **Toekomstbestendig**: voorbereid op profielen, MIDI, ritme en zwarte toetsen.
4. **Betrouwbaar**: pure logica getest in Node; rooktest voor alle schermen.
5. **Begrijpelijk**: vaste lagen, kleine modules, JSDoc bij publieke functies.

## Lagen

```
site/
  index.html              Alle schermen (section.view) als HTML; laadt css/* en js/main.js
  css/                    tokens → base → components → per feature → kid → layout (volgorde telt)
  js/
    main.js               Startpunt: kiest adapters, maakt de sessie, meldt features aan, start de router
    core/                 Pure logica en gegevens: geen DOM, geen browser-API's, getest in Node
      note.js             Notenmodel (diatonische index, C4 = 28), naam/MIDI/frequentie, willekeurige regel
      ranges.js           Fases en notenbereiken
      songs.js            Liedjes (noten + duur)
      lessons.js          Lesinhoud (scènes) en delen
      path.js             Leerpad: regels per les, status, volgende stap
      practice.js         Oefening per les (configuratie)
      progress.js         Voortgang in het leerpad, berekend uit een profiel
      stats.js            Minuten, dagen op rij, weekoverzicht, lopend gemiddelde
      i18n.js             Taal: t('Nederlandse tekst') → tekst in de gekozen taal
      notestats.js        Statistiek per noot: oordeel, lastigste noten, gewogen kiezen, opfrisser, ankerhint
      backup.js           Export en samenvoegende import (schema 1 en 2)
      pitch-detect.js     Toonhoogte (autocorrelatie) en aanslagdetectie
      util.js, clefs.js   Hulpjes; sleutels als SVG-pad
    ports/index.js        Contracten (JSDoc): NoteInput, SoundOut, Storage
    adapters/             Implementaties van de poorten
      storage-local.js    localStorage (sleutels beginnen met piano:)
      sound-synth.js      Klanken met Web Audio
      input-mic.js        Microfoon → noten (gebruikt core/pitch-detect)
    state/
      migrations.js       Schema's, standaardinstellingen, migratie 1 → 2
      repository.js       Laden en bewaren via de Storage-poort; geeft het actieve profiel
      session.js          Actief profiel + "vandaag" + kleine hulpjes; gaat als ctx.session naar features
    app/
      router.js           Hash-router met register
      events.js           Kleine gebeurtenissenbus tussen features
      feature.js          Het feature-contract (JSDoc)
      version.js          APP_VERSION (bijgewerkt door het releasescript)
    ui/
      staff.js            Notenbalk tekenen
      keyboard.js         Schermklavier
      dom.js              $, knoppenrijen, standalone-detectie
    i18n/                 Vertalingen: en.js (woordenboek), lessons.en.js (lessen, hints, liedjes), apply.js
    features/
      home.js             Dashboard en "Volgende stap"
      practice/           Oefenscherm: index (routes), shared, play (Spelen/Note Rush/mic),
                          name (Benoemen), ear (Gehoor), training (dagtraining)
      lessons.js          Lessenlijst en uitleg-speler
      notes.js            Mijn noten (#noten) en de kaart Lastige noten op het beginscherm
      settings.js         Instellingen en back-up
      onboarding.js       Welkomstgids
      update.js           Versie en updates
      install.js          Op het beginscherm zetten
```

### Afhankelijkheidsregels

```
features  →  ui, core, app (contract), adapters alleen via ctx
ui        →  core
state     →  core (+ Storage-poort via de repository)
adapters  →  core
core      →  niets
main.js   →  alles (bouwt en verbindt)
```

Eén bewuste uitzondering: `features/practice/play.js` maakt zelf een `MicInput`, omdat de microfoon vanuit een tik moet starten (iOS). Een tweede invoerbron (MIDI) komt via een `NoteInput` in `ctx` (zie [how-to](docs/how-to/invoerbron-toevoegen.md)).

## Kernconcepten

### Context

`main.js` bouwt één `ctx` en geeft die aan `setup()` van elke feature:

| Veld | Wat |
|---|---|
| `session` | `data` (actief profiel), `settings`, `today`, `day()`, `inc(k)`, `set(k, v)`, `persist()` |
| `sound` | `SoundOut`: `play`, `right`, `wrong`, `unlock`, `setVoice`, `voices` |
| `storage` | `Storage`-poort (o.a. `persist()` = vraag om blijvende opslag) |
| `events` | `on`/`emit`: `settings`, `sensitivity`, `data`, `onboarding` |
| `nav` | `prev`: de vorige #hash, voor terugknoppen |

### Feature-contract

```js
export default {
  id: 'lessons',
  views: ['vUitleg', 'vLesson'],          // schermen in index.html
  match: h => h === 'uitleg' || /^les-\d+$/.test(h),
  setup(ctx) { /* eenmalig: knoppen koppelen */ },
  enter(h) { /* scherm tonen; ook bij wisselen binnen deze feature */ },
  leave(next) { /* opruimen bij naar een andere feature gaan */ }
};
```

De router toont de `views` van de feature die past en verbergt alle andere. Geen `match` = geen eigen scherm (onboarding, update, install). Home is de fallback.

### Oefeningen

Note Rush, Spelen, Benoemen en Gehoor zijn oefeningstypes in `features/practice/`. Vrij oefenen, de dagtraining en de oefening bij een les gebruiken dezelfde code; een oefening bij een les is configuratie in `core/practice.js`:

```js
1: { mode: 'name', ranges: [['t', 28, 35]], goal: 15, piano: true, hint: '…' }
```

### Data

Opslag in `localStorage` onder `piano:v2` (schema 2, profielen). Bij de eerste start na de update wordt `piano:v1` gemigreerd en blijft als vangnet staan. Zie [data-model.md](docs/data-model.md) en [ADR 0004](docs/adr/0004-schemamigraties.md).

### Cache-busting en updates

Elke import en elk stylesheet heeft `?v=N`. De service worker haalt de pagina altijd eerst van het netwerk; overige bestanden komen uit de cache maar hebben per versie een nieuwe URL. `node tools/release.mjs "omschrijving"` hoogt alles in één keer op.

## Kwaliteit

| Wat | Hoe |
|---|---|
| Unittests | `npm test` (= `node --test`): core, state/migratie, nootherkenning |
| Rooktest | `python3 tools/smoke.py`: alle schermen en stromen in Chrome met nep-microfoon, plus migratie (40 controles) |
| Versies gelijk | `node tools/release.mjs --check` |

## Afwijkingen van het plan

- **Schermen blijven in `index.html`.** Per feature een eigen sjabloon voegde weinig toe; de feature declareert welke `views` van hem zijn.
- **Geen store met abonnementen.** Een sessie-object plus een kleine eventbus is genoeg voor deze app.
- **Geen `TouchInput`-adapter.** Aantikken zit in de oefening zelf; dat is eenvoudiger en even goed testbaar via de rooktest.
- **Lesinhoud staat in één bestand** (`core/lessons.js`) in plaats van een map per les. Splitsen kan wanneer Deel 2 er komt.
- **`noteStats` in het profiel** komt pas met slim herhalen (fase 4); het schema laat ruimte.

## Documentatie

- `ARCHITECTURE.md`: dit document
- `docs/adr/`: architectuurbesluiten
- `docs/data-model.md`: opslag, schema's en migraties
- `docs/how-to/`: stappenplannen
- `CHANGELOG.md`: wijzigingen per versie
