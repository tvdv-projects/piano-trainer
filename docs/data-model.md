# Datamodel

## Huidig (schema 1, sleutel `piano:v1`)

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

## Doel (schema 2, sleutel `piano:v2`)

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
      "practiced": [0],
      "noteStats": { "t:30": { "seen": 40, "correct": 36, "avgMs": 1600 } }
    }
  }
}
```

## Migratie 1 → 2

1. Lees `piano:v1`.
2. Maak profiel `p1` met naam ‘Ik’ (later aan te passen) en neem `settings`, `days`, `lessons`, `practiced` over.
3. Schrijf `piano:v2`; laat `piano:v1` staan als vangnet tot een volgende release.

## Regels

- Alle sleutels beginnen met `piano:` (alle Pages-sites van tvdv-projects delen dezelfde opslag).
- Tijden in milliseconden, duur in seconden, datums als lokale `YYYY-MM-DD`.
- Back-ups: `{ "app": "piano-trainer", "schema": n, ... }`; import migreert eerst en voegt daarna samen (hoogste waarde per dag en veld wint; lijsten worden samengevoegd).
