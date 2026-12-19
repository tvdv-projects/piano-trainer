# ADR 0001 — Gewone JavaScript-modules, geen framework en geen build-stap

- Status: **Voorstel** (wacht op akkoord van Thomas)
- Datum: 2026-12-19

## Context

De app is een statische web-app op GitHub Pages die offline moet werken (service worker), op iPhones en een Android-tablet. Hij wordt doorontwikkeld door Claude, in korte rondes, en getest door Thomas. Belangrijk zijn: aanpasbaarheid, lichtvoetigheid, toekomstbestendigheid (profielen, MIDI, ritme, zwarte toetsen) en weinig onderhoud.

## Opties

| | A. Gewone ES-modules | B. Lichte bibliotheek zonder build (Preact + htm of Lit, meegeleverd) | C. Framework met build (React/Vue/Svelte + Vite + TypeScript) |
|---|---|---|---|
| Runtime-afhankelijkheden | Geen | Eén kleine bibliotheek (± 5–15 kB) | Framework + bundel |
| Build-stap nodig | Nee | Nee | Ja (Node, Vite, CI-build) |
| Offline/service worker | Eenvoudig | Eenvoudig (bibliotheek in de repo) | Werkt, maar met extra configuratie |
| Onderhoud (updates, beveiliging) | Minimaal | Klein | Regelmatig (dependency-updates) |
| Structuur en herbruikbare componenten | Zelf afspreken (conventies) | Componenten en reactiviteit ingebouwd | Volledig |
| Typecontrole | Via JSDoc + `tsc --noEmit` (alleen bij ontwikkelen) | Idem | TypeScript |
| Geschikt voor deze omvang (± 2.500 regels) | Ja | Ja | Overkill |

## Besluit (voorstel)

**Optie A: gewone ES-modules**, met:

- een duidelijke laagindeling (core, ports, adapters, state, ui, features) en vaste conventies voor componenten (zie `ARCHITECTURE.md`);
- een kleine eigen store met meldingen bij wijzigingen (± 40 regels) in plaats van een framework;
- **typecontrole zonder build**: JSDoc-types in de code en `// @ts-check`, gecontroleerd met `tsc --noEmit` in een GitHub Action. Dat geeft de veiligheid van TypeScript, maar de browser draait gewoon de bestanden;
- ontwikkeltools (tests, typecontrole, releasescript) alleen als dev-afhankelijkheid, nooit in de app zelf.

**Uitwijkroute:** wordt de interface veel complexer (bijv. bladmuziek-editor), dan kan per feature worden overgestapt op optie B (Lit of Preact meegeleverd in de repo), zonder de rest om te bouwen. De laagindeling maakt dat mogelijk.

## Gevolgen

- + Geen bundel, geen kapotte builds, geen afhankelijkheden die verouderen; de app laadt snel en werkt offline.
- + Elke wijziging is direct zichtbaar in de code die de browser draait; eenvoudig te debuggen.
- − Structuur hangt af van discipline: daarom conventies, typecontrole en tests in CI.
- − Geen kant-en-klare componentbibliotheek: we bouwen een klein eigen UI-kit (notenbalk, klavier, knoppen, voortgangsbalk).
