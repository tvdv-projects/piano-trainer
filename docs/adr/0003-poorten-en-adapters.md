# ADR 0003 — Poorten en adapters voor invoer, geluid en opslag

- Status: Aangenomen
- Datum: 2026-12-19

## Context
Invoer komt nu van de microfoon of knoppen; straks ook van MIDI (Android-tablet, MIDIWeb Browser op iOS). Geluid komt van de synthesizer; straks ook via MIDI naar de piano (koptelefoonmodus). Oefeningen moeten daar niets van merken.

## Besluit
Oefeningen en features hangen af van kleine interfaces (`NoteInput`, `SoundOut`, `Storage`) en krijgen implementaties via de context. Adapters: `MicInput`, `TouchInput`, `MidiInput`; `SynthOut`, `MidiOut`; `LocalStorage`.

## Gevolgen
- + MIDI toevoegen = één adapter, geen wijzigingen in oefeningen (Open/Closed, Dependency Inversion).
- + Adapters zijn los te testen met nep-implementaties.
- − Iets meer bestanden en een expliciete samenstelling in `main.js`.
