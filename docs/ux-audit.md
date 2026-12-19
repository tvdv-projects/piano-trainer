# UX-audit — versie 26 (20 december 2026)

> **Status (versie 27):** opgelost: 1.1–1.6, 2.1–2.7, 3.1–3.4, 4.1–4.7, 4.9, 4.10, 4.12, 4.13. Opnieuw gemeten: geen tekst kleiner dan 12 px meer, accent op licht 4,9:1 en wit op accentvlak 4,8:1, schermklavier op een staande telefoon 11 toetsen van 29 px. Bewust open: 4.8 tabletlayout (samen met MIDI), 4.11 stippen, 4.14 volgorde van de instellingen. Nog op de iPhone te controleren: de leesbaarheid van de statusbalk in de lichte modus als app op het beginscherm.

Alle schermen doorgelopen op telefoon (390 × 844) in licht en donker, en op tablet (1024 × 768). Getoetst aan:

- **WCAG 2.2 niveau AA**: contrast 4,5:1 voor tekst (3:1 voor grote tekst), tikdoelen minimaal 24 px (2.5.8), toegankelijke namen, status voor schermlezers.
- **Apple Human Interface Guidelines / Material**: tikdoelen 44 pt / 48 dp, één duidelijke primaire actie per scherm, consistente knoppen.
- **Nielsen-heuristieken**: zichtbare status, herkenbaarheid boven herinneren, consistentie, minimalistisch ontwerp, foutpreventie.

Meting: script met Playwright dat per scherm voor elke tekst het contrast berekent en ook tikdoelen, lettergroottes en labels meet (38 schermtoestanden). Daarnaast heb ik de screenshots handmatig beoordeeld.

**Totaalbeeld:** de basis is goed. De stijl is rustig en modern, de toegankelijke namen zijn compleet (0 knoppen zonder label), `lang="nl"` staat goed, er is geen horizontaal scrollen en `prefers-reduced-motion` wordt gerespecteerd. De belangrijkste winst zit in drie dingen: één primaire knopstijl, het accentrood donkerder maken voor contrast, en het beginscherm herordenen zodat de actie bovenaan staat.

Ernst: **H** = hoog (blokkeert of verwart, of faalt op WCAG AA), **M** = middel, **L** = laag/polish.

---

## 1. Consistentie en hiërarchie

| # | Ernst | Bevinding | Aanbeveling |
|---|---|---|---|
| 1.1 | H | **Primaire knop heeft drie verschillende stijlen.** Rood (Start, tegel Dagtraining), zwart in licht (Oefenen, Goed gespeeld, Afspelen in de les, Volgende in de gids) en wit in donker. De gebruiker kan niet op kleur leren "dit is de hoofdactie". | Eén primaire stijl: gevuld accent met witte tekst. Secundair: omlijnd. Zwart alleen voor neutrale bediening (of helemaal niet). Vastleggen als tokens `--btn-primary-*`. |
| 1.2 | H | **Licht thema: het dashboard blijft donker** (al gemeld in issues.md), met een harde overgang halverwege het scherm. | Kies: dashboardkleuren laten meewisselen met het thema (aanrader, minste verrassing), of overal een bewuste donkere hero. Niet half om half. |
| 1.3 | M | **Twee "volgende stap"-acties concurreren** op het beginscherm: de kaart "Volgende stap" en de rode tegel Dagtraining zien er allebei uit als hoofdactie. | De kaart Volgende stap is de enige primaire actie. De tegel Dagtraining wordt een gewone tegel (eventueel met accent-icoon). |
| 1.4 | M | **Labels op de microfoonknop zijn dubbelzinnig.** "Microfoon aan" leest als status, maar de microfoon staat dan juist uit. | Uit: "Zet microfoon aan" (actie). Aan: "Luistert…" met de pulserende stip (status). Of een vast label "Microfoon" plus een duidelijke aan/uit-schakelaarstijl. |
| 1.5 | M | **De drie zelfcontroleknoppen in Spelen** (Controleer, Goed gespeeld, Nog eens) lopen over twee regels en "Nog eens" is onduidelijk (wat gebeurt er dan?). | Eén rij: "Toon namen" (secundair), "Goed gespeeld" (primair). "Nog eens" vervalt of wordt een icoonknop met label "Opnieuw". |
| 1.6 | L | Ruimte en grootte van titels verschillen per paneel (h2 in Benoemen, geen kop in Instellingen, h3 in het dashboard). | Vaste koppenstructuur: h1 per scherm (in de balk), h2 per paneel. Helpt ook schermlezers (2.2). |

## 2. Toegankelijkheid (WCAG 2.2 AA)

| # | Ernst | Bevinding | Aanbeveling |
|---|---|---|---|
| 2.1 | H | **Wit op accentrood (#ef4a35) haalt 3,68:1.** Dat zakt onder 4,5:1 bij: tegel Dagtraining (de subtekst haalt zelfs maar 3,04:1 door de transparantie), Start, de genummerde badges in het leerpad en het installatievenster. Rood op wit ("Volgende stap", "Les nog eens bekijken") geeft ook 3,68:1, en de terugknoppen in de balk 4,13:1. | Accent voor tekst en vlakken naar ±`#d23a25` (≥ 4,5:1 met wit). Het lichte rood mag blijven voor grote decoratieve vlakken en in het donkere thema. Subtekst op een rood vlak volledig wit, zonder transparantie. |
| 2.2 | M | **Koppen ontbreken** op Instellingen, Les en Uitleg (paneeltitels zijn `<b>`/`<p>`). Schermlezers kunnen niet per kop springen. | Balktitel als `<h1>`, groepstitels als `<h2>`. |
| 2.3 | M | **Gesegmenteerde knoppen** (Regel/Liedje, Notennaam/Klavier, iPhone/Android) tonen hun keuze alleen visueel. | `aria-pressed="true/false"` (of `role="tablist"` met `aria-selected`). |
| 2.4 | M | **Meldingen van de dagtraining** ("Note Rush klaar, door naar Spelen") en de sterren in Note Rush worden niet voorgelezen. | `aria-live="polite"` op `#msg` en `#stars`. |
| 2.5 | M | **Tekst van 10–11 px**: leerpadregels en aslabels in het dashboard, letters op het schermklavier. Zakt onder de gangbare ondergrens van 12 px en is lastig op afstand. | Minimaal 12 px; klavierletters 13 px. |
| 2.6 | L | Een donker ✓-badge in het leerpad (donker thema) haalt 1,99:1. | Wit vinkje op groen (zoals in licht). |
| 2.7 | L | Venster "Op beginscherm zetten": focus blijft niet in het venster, en Escape sluit het niet. | Focus naar het venster bij openen, terug naar de knop bij sluiten, Escape sluit. |

## 3. Tikdoelen (HIG 44 pt; WCAG 2.5.8 minimaal 24 px)

| # | Ernst | Bevinding | Aanbeveling |
|---|---|---|---|
| 3.1 | H | **Tandwiel in de oefenbalk is 20 × 44 px**: makkelijk mis te tikken, vlak naast de titel. | Tikvlak 44 × 44 (padding), icoon blijft 20 px. |
| 3.2 | H | **Les-eindscherm: knop "Volgende: Het klavier" is ingeklemd tot 26 px hoog** (opmaakfout: de knop staat los onder de andere twee). | Eindkaart als verticale lijst met volle breedte: "Oefen dit nu" (primair), "Volgende les: …", "Nog eens". |
| 3.3 | H | **Schermklavier: witte toetsen zijn 21 px breed** (15 toetsen op een telefoon) en liggen tegen elkaar. Dat haalt de WCAG-ondergrens van 24 px niet (2.5.8), en ook niet de 44 pt van Apple; de hoogte van 150 px helpt, maar mis-tikken op de buurtoets blijft waarschijnlijk. | Op de telefoon staand 1½ octaaf met de notenreeks gecentreerd en 2 octaven in liggende stand; of horizontaal scrollen met de juiste C in beeld. Op de tablet groter. |
| 3.4 | L | Kleine knoppen van 36–40 px hoog: Afspelen, Speel noot, de segmenten, Oefenen/Les opnieuw. "Les nog eens bekijken" is een tekstlink van 21 px. | Standaardhoogte 44 px voor alle knoppen; tekstlinks met padding tot 44 px. |
| 3.5 | ✓ | Letterknoppen (41 × 64) en schakelaars (heel de regel is tikbaar via `label`) zijn in orde. | — |

## 4. Schermen

### Beginscherm
| # | Ernst | Bevinding | Aanbeveling |
|---|---|---|---|
| 4.1 | H | **De acties staan onder de vouw.** Eerst komen zes cijfers, het leerpad en een grafiek. Op een telefoon zie je alleen "Volgende stap" net, en Note Rush, Spelen en de andere oefeningen pas na scrollen. | Volgorde: begroeting → Volgende stap → tegels → voortgang. Cijfers compacter: 3 kerncijfers (dagen op rij, minuten vandaag, deze week) en de rest achter "Meer". |
| 4.2 | M | Statlabels breken lelijk af ("gehoor goed · 7" / "d") en "7 d" is jargon. | "Gehoor (7 dagen)" of één regel "afgelopen week" boven de rij. |
| 4.3 | M | Grafiek "Minuten per dag" heeft geen schaal of doel; je ziet niet wat een goede dag is. | Stippellijn op het dagdoel (15 min) met label; tik op een staaf toont minuten. |
| 4.4 | L | De leerpadkaart heeft rechts twee regels kleine tekst die met de linkertekst botst. | Eén regel: "2 van 7 · volgende: De vioolsleutel", 13 px. |

### Oefenschermen
| # | Ernst | Bevinding | Aanbeveling |
|---|---|---|---|
| 4.5 | M | **Dagtraining: de bloktabs zijn afgekapt** ("1 · Note R…", "3 · Benoe…"). | Korter label ("Rush", "Spelen", "Namen") of het nummer weglaten; tijd eronder. |
| 4.6 | M | **Gehoor: leeg wit notenvlak** vóór de eerste noot. Het lijkt kapot. | Lege toestand: oortje-icoon en "Tik op Speel noot". Of de balk tonen met een vraagteken op de plek van de noot. |
| 4.7 | L | De tip "Ankernoten: …" staat onder elk oefenscherm, ook bij Gehoor en in de kinderstand, waar hij niet relevant is. | Alleen bij Benoemen/Spelen tonen, of als uitklapbare "Tip". |
| 4.8 | L | Op de tablet is de inhoud 640 px smal; de notenbalk blijft klein. Voor lezen op afstand bij de piano is dat te klein. | Tabletlayout (staat al in het plan): balk op volle breedte, klavier eronder, bediening opzij; liggend als uitgangspunt. |

### Lessen
| # | Ernst | Bevinding | Aanbeveling |
|---|---|---|---|
| 4.9 | M | Lange lestitels botsen in de balk met de terugknop ("‹ Uitleg Handhouding en vingers", niet gecentreerd). | Balktitel inkorten met ellips, of de titel als h1 boven de les zetten en de balk alleen "Uitleg" tonen. |
| 4.10 | M | Eindscherm: naast de kaart "Les klaar!" staan nog Vorige/Afspelen/Klaar. Dat zijn twee sets acties tegelijk. | Bij de eindkaart de spelerknoppen verbergen. |
| 4.11 | L | De voortgangsstippen zijn klein (6 px) en niet tikbaar. | Zo laten (alleen voortgang) of tikbaar maken om naar een scène te springen. |

### Welkomstgids en instellingen
| # | Ernst | Bevinding | Aanbeveling |
|---|---|---|---|
| 4.12 | M | Welkomstgids: de drie witte kaarten (Uitleg, Note Rush…) zien eruit als knoppen maar zijn niet tikbaar. | Platte lijst met iconen in plaats van kaarten. |
| 4.13 | L | Welkomstgids: groot leeg vlak tussen inhoud en knoppen. | Inhoud verticaal centreren, of een illustratie. |
| 4.14 | L | Instellingen zijn lang. Wat je vaak verandert (fase) en wat je bijna nooit verandert (back-up, versie) staan door elkaar. | Volgorde: Oefenen → Klank → Weergave → Microfoon → Voortgang → Hulp → Versie (grotendeels al zo). Kinderstand bij "Profiel" zodra er profielen zijn. |

## 5. Wat al goed is

- Duidelijke feedback bij antwoorden: kleur, tekst én geluid (niet alleen kleur), met `aria-live`.
- Toegankelijke namen overal; klaviertoetsen hebben namen als "C4".
- Focusrand zichtbaar (`:focus-visible`), beweging uit bij `prefers-reduced-motion`.
- Veilige marges voor de notch en de statusbalk; geen horizontaal scrollen.
- Herkenbare navigatie: terug linksboven, instellingen rechtsboven, en terugvegen werkt door de #hash-router.
- Kinderstand met grotere knoppen en minder keuzes.

## Voorstel volgorde

1. **Snelle winst (± 1 avond):** 2.1 accentkleur, 3.1 tandwiel, 3.2 les-eindscherm, 2.3/2.4 ARIA, 2.5 lettergroottes, 4.5 tabs, 4.6 lege toestand.
2. **Visueel systeem:** 1.1 knopstijlen + 1.2 licht/donker dashboard + 1.3. Doe ze in één keer, want ze raken dezelfde tokens.
3. **Beginscherm herordenen:** 4.1–4.4.
4. **Tablet en klavier:** 3.3 en 4.8, samen met MIDI (de tablet bij de piano).
