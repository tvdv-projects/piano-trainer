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

Later (fase 4, slim herhalen) komt er per profiel `noteStats` bij, bijv. `{ "t:30": { "seen": 40, "correct": 36, "avgMs": 1600 } }`.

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
