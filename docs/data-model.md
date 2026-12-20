# Datamodel

## Schema 1 (sleutel `piano:v1`, tot en met versie 25)

```json
{
  "version": 1,
  "settings": { "phase": "1", "kid": false, "sensitivity": 0.5, "useMic": true, "nameInput": "text",
                "sound": true, "song": "ode", "voice": "piano", "keyLabels": "c", "colorNotes": false,
                "theme": "system", "onboarded": true, "earRef": true },
  "days": { "2026-12-19": { "rush": 120, "play": 300, "name": 300, "ear": 60,
                            "correct": 40, "total": 50, "avgMs": 1800,
                            "playNotes": 30, "playAvgMs": 1500, "earCorrect": 8, "earTotal": 10 } },
  "lessons": [0, 1],
  "practiced": [0]
}
```

## Schema 2 (sleutel `piano:v2`, vanaf versie 26)

```json
{
  "schema": 2,
  "activeProfile": "p1",
  "profiles": {
    "p1": {
      "name": "Thomas",
      "color": "#ef4a35",
      "settings": { "...": "zoals schema 1" },
      "days": { "...": "zoals schema 1" },
      "lessons": [0, 1],
      "practiced": [0]
    }
  }
}
```

Vanaf versie 32 (fase 4, slim herhalen) heeft elk profiel `noteStats` (geen schemawijziging: ontbreekt het, dan wordt het `{}`):

```json
"noteStats": {
  "t:30":  { "seen": 40, "correct": 36, "ms": 1600, "recent": [1, 1, 0, 1, 0.5, 1, 1, 1, 1, 1], "conf": { "32": 2 } },
  "t:31#": { "...": "noot met teken" },
  "g:5":   { "...": "gehoor, letter 0–6 (A)" }
}
```

- Sleutel: `<sleutel>:<noot>` voor lezen (`t` of `b`, noot als in `core/note.js`), `g:<letter>` voor gehoor.
- `recent`: laatste 10 uitslagen; 1 = goed, 0 = fout, 0,5 = fout via de microfoon (kan aan de herkenning liggen).
- `ms`: lopend gemiddelde reactietijd bij goede antwoorden. `conf`: waarvoor je de noot aanzag (letter of MIDI-noot).
- Logica in `core/notestats.js`: oordeel (nieuw/sterk/wankel/lastig), gewogen kiezen (lastig samen ≤ 40%), opfrisser per onderwerp, ankerhint.

## Migratie 1 → 2 (`site/js/state/migrations.js`)

1. Lees `piano:v1` en de nog oudere `piano:lessen` (afgeronde lessen vóór versie 24).
2. Maak profiel `p1` met naam ‘Ik’ en neem `settings`, `days`, `lessons` (samengevoegd) en `practiced` over. Ontbrekende instellingen krijgen hun standaard.
3. Schrijf meteen `piano:v2`. `piano:v1` blijft ongewijzigd staan als vangnet.
4. Staat er al een geldige `piano:v2`, dan wint die. Kapotte opslag geeft een leeg profiel in plaats van een fout.

Getest in `tests/state.test.mjs` en in de rooktest (scenario "migratie").

## Regels

- Alle sleutels beginnen met `piano:` (alle Pages-sites van tvdv-projects delen dezelfde opslag).
- Tijden in milliseconden, duur in seconden, datums als lokale `YYYY-MM-DD`.
- Back-ups (`core/backup.js`): `{ "app": "piano-trainer", "schema": 2, "profile": { name, settings, days, lessons, practiced } }`. Import accepteert ook schema 1 (velden bovenaan) en voegt samen: hoogste waarde per dag en veld wint, gemiddelden gaan mee met hun aantal, lijsten worden samengevoegd. Instellingen uit een back-up worden niet overgenomen.
