# How-to's

Korte stappenplannen voor veelvoorkomend werk. Achtergrond: [ARCHITECTURE.md](../../ARCHITECTURE.md).

| Ik wil… | How-to |
|---|---|
| een liedje toevoegen | [liedje-toevoegen.md](liedje-toevoegen.md) |
| een les toevoegen aan het leerpad | [les-toevoegen.md](les-toevoegen.md) |
| een oefening bij een les, of een nieuw oefeningstype | [oefening-toevoegen.md](oefening-toevoegen.md) |
| een nieuw scherm (feature) | [nieuwe-feature.md](nieuwe-feature.md) |
| een klank toevoegen | [klank-toevoegen.md](klank-toevoegen.md) |
| een invoerbron toevoegen (MIDI) | [invoerbron-toevoegen.md](invoerbron-toevoegen.md) |
| een instelling of opgeslagen veld toevoegen | [instelling-toevoegen.md](instelling-toevoegen.md) |
| een nieuwe versie uitbrengen | [release.md](release.md) |

Zie ook de [UX-audit](../ux-audit.md) (versie 26).

## Tests draaien

```sh
npm test                                     # unittests (node --test): core, opslag/migratie, nootherkenning
python3 tools/smoke.py --shots /tmp/smoke    # rooktest in Chrome (40 controles), screenshots optioneel
node tools/release.mjs --check               # zijn alle versienummers gelijk?
```

De rooktest start zelf een lokale server en gebruikt een nep-microfoon. Vereist Playwright (`pip install playwright`) en Chrome/Chromium (`--chrome pad`). Npm-pakketten zijn niet nodig.
