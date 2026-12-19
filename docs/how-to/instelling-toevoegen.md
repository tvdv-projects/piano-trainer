# Een instelling of opgeslagen veld toevoegen

1. Standaardwaarde in `DEFAULT_SETTINGS` in `site/js/state/migrations.js`. Bestaande gebruikers krijgen die vanzelf (`normalizeProfile`), dus een migratie is niet nodig.
2. Veld in `index.html` (Instellingen) en koppelen in `site/js/features/settings.js`:
   - in `apply()` het veld op de opgeslagen waarde zetten;
   - in `setup()` de handler: `set('naam', waarde)` voor alleen bewaren, of `change('naam', waarde)` als de oefeningen opnieuw moeten beginnen (stuurt het event `settings`).
3. Lezen in een feature met `ctx.session.settings.naam`.

## Nieuw veld per dag of per profiel

- Per dag (teller): `ctx.session.inc('mijnTeller')`. Back-up en samenvoegen werken vanzelf (hoogste waarde telt). Is het een gemiddelde, voeg het paar toe aan `PAIRS` in `core/backup.js`.
- Per profiel: voeg het toe aan `emptyProfile` en `normalizeProfile` in `migrations.js`, en aan export/import in `core/backup.js`.
- Verandert de vorm van bestaande gegevens? Dan een nieuw schema met migratie: zie [ADR 0004](../adr/0004-schemamigraties.md) en [data-model.md](../data-model.md). Voeg een test toe in `tests/state.test.mjs`.
