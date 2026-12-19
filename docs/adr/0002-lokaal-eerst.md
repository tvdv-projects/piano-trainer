# ADR 0002 — Lokaal eerst, geen server

- Status: Aangenomen
- Datum: 2026-12-19

## Context
Inloggen met een eigen backend (Supabase) bleek te veel beheer: e-mailservice, privacy, accounts voor kinderen. Iedereen gebruikt een eigen apparaat; de tablet bij de piano wordt gedeeld.

## Besluit
Alle data staat op het apparaat (`localStorage`). Overzetten gaat via back-up (export/import, samenvoegend). Meerdere gebruikers op één apparaat via profielen. Opslag zit achter de `Storage`-poort, zodat later synchronisatie (bijv. een privé-gist) als adapter kan worden toegevoegd.

## Gevolgen
- + Geen server, geen accounts, geen persoonsgegevens buiten het apparaat; iedereen met de link kan de app gebruiken.
- − Geen automatische synchronisatie tussen apparaten (bewust uitgesteld).
- − Op iOS heeft de app op het beginscherm een eigen opslag; de back-up lost dat op.
