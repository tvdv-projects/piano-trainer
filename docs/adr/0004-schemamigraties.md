# ADR 0004 — Versiebeheer van opgeslagen data met migraties

- Status: Aangenomen
- Datum: 2026-12-19

## Context
De opgeslagen data verandert mee met de app (profielen, notenstatistiek, ritme). Gebruikers mogen bij een update nooit voortgang kwijtraken.

## Besluit
De data heeft een veld `schema`. Bij het laden draait de repository alle migraties van de opgeslagen versie naar de huidige, in volgorde. Elke migratie is een pure functie, idempotent en heeft een unittest met echte voorbeelddata. Back-ups dragen hun schemaversie mee en worden bij import eerst gemigreerd.

## Gevolgen
- + Updates zijn veilig; oude back-ups blijven bruikbaar.
- − Elke wijziging aan de opslag vraagt een migratie + test.
