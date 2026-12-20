// Uitleg: korte geanimeerde lessen. Elke les is een reeks scènes.
// Een scène: t = tekst; staff = { clef, notes, ...opties voor drawStaff }; staff2 = tweede balk (bas);
// keys = { lo, hi, hl: [witte toetsen], hlBlack: [witte toets waarna de zwarte oplicht], labels };
// seq = noten die na elkaar oplichten en klinken (op balk en klavier); play = noten die samen klinken.
// Diatonische index: C4 (middelste C) = 28, D4 = 29 … B4 = 34, C5 = 35. Bas: G2 = 18 … C4 = 28.
// Deel 3: een noot met teken is een tekst: '31#' = F♯4, '34b' = B♭4, '31n' = F met herstellingsteken (zie core/note.js).
// staff.key = voortekening (bijv. ['38#'] voor G-groot), staff.keyHL = voortekening oplichten.

const KB = { lo: 21, hi: 42 };             // C3 tot C6
const KBT = { lo: 28, hi: 42 };            // C4 tot C6
const KBB = { lo: 14, hi: 28 };            // C2 tot C4

export const PARTS = [
  { title: 'Deel 1 · De basis (met techniek)', ready: true, ids: [0, 1, 2, 3, 4, 5, 6] },
  { title: 'Deel 2 · Ritme', ready: true, ids: [7, 8, 9, 10, 11] },
  { title: 'Deel 3 · Zwarte toetsen en toonsoorten', ready: true, ids: [12, 13, 14] },
  { title: 'Deel 4 · Harmonie', ready: false, items: ['Intervallen', 'Akkoorden'] },
  { title: 'Deel 5 · Echt spelen', ready: false, items: ['Vingerzetting', 'Twee handen', 'Dynamiek', 'Articulatie', 'Herhalingstekens en tempo', 'Het pedaal', 'Versieringen'] }
];

export const LESSONS = [
  { id: 0, title: 'Handhouding en vingers', sub: 'Ronde vingers, ontspannen pols en vingernummers', scenes: [
    { t: 'Voordat je speelt: ga rechtop zitten, met je onderarmen ongeveer op de hoogte van de toetsen. Je schouders blijven laag en ontspannen.', keys: { ...KBT } },
    { t: 'Houd je hand alsof je een kleine bal vasthoudt: ronde vingers, en je speelt met de toppen van je vingers. Niet met platte vingers.', keys: { ...KBT } },
    { t: 'Je pols blijft los en ongeveer in één lijn met je hand: niet laten hangen en niet omhoog duwen.', keys: { ...KBT } },
    { t: 'Je vingers hebben nummers: de duim is 1, de wijsvinger 2, de middelvinger 3, de ringvinger 4 en de pink 5. Dat geldt voor beide handen.', keys: { ...KBT, fingers: { 28: 1, 29: 2, 30: 3, 31: 4, 32: 5 } } },
    { t: 'In de beginpositie ligt je rechterduim op de middelste C. Elke vinger krijgt zijn eigen toets: C, D, E, F, G.', keys: { ...KBT, fingers: { 28: 1, 29: 2, 30: 3, 31: 4, 32: 5 } }, seq: [28, 29, 30, 31, 32] },
    { t: 'Je linkerhand spiegelt: de pink (5) op de C eronder, de duim (1) op de G.', keys: { lo: 21, hi: 32, fingers: { 21: 5, 22: 4, 23: 3, 24: 2, 25: 1 } }, seq: [21, 22, 23, 24, 25] },
    { t: 'Voel je spanning in je hand, pols of schouders? Stop even, schud je handen los en begin opnieuw. Langzaam en ontspannen is sneller dan snel en gespannen.', keys: { ...KBT, hl: [28] }, play: [28] }
  ] },

  { id: 1, title: 'Het klavier', sub: 'Zwarte groepjes, de C en het octaaf', scenes: [
    { t: 'Een pianoklavier herhaalt steeds hetzelfde patroon: witte toetsen met groepjes zwarte toetsen ertussen.', keys: { ...KB } },
    { t: 'Kijk naar de zwarte toetsen. Ze staan in groepjes van twee…', keys: { ...KB, hlBlack: [21, 22, 28, 29, 35, 36] } },
    { t: '…en in groepjes van drie.', keys: { ...KB, hlBlack: [24, 25, 26, 31, 32, 33, 38, 39, 40] } },
    { t: 'De witte toets direct links van elk groepje van twee is een C.', keys: { ...KB, hl: [21, 28, 35, 42], hlBlack: [21, 22, 28, 29, 35, 36] }, play: [28] },
    { t: 'Daarna volgen D, E, F, G, A en B. Na de B begint het weer bij C.', keys: { ...KB, labels: true }, seq: [28, 29, 30, 31, 32, 33, 34, 35] },
    { t: 'Van de ene C naar de volgende is een octaaf: acht witte toetsen. Ze klinken als dezelfde noot, alleen hoger.', keys: { ...KB, hl: [28, 35] }, seq: [28, 35] },
    { t: 'De C die het dichtst bij het midden van het klavier ligt, heet de middelste C. Daar begin je bijna altijd.', keys: { ...KB, hl: [28] }, play: [28] }
  ] },
  { id: 2, title: 'De notenbalk', sub: 'Lijnen, tussenruimtes en hoog of laag', scenes: [
    { t: 'Muziek schrijf je op een notenbalk. Die heeft vijf lijnen.', staff: { clef: 't', notes: [], noClef: true, lineHL: [0, 1, 2, 3, 4] } },
    { t: 'Tussen de lijnen zitten vier tussenruimtes.', staff: { clef: 't', notes: [], noClef: true, spaceHL: [0, 1, 2, 3] } },
    { t: 'Een noot staat óp een lijn: de lijn loopt dwars door de noot heen…', staff: { clef: 't', notes: [32], noClef: true, lineHL: [1] } },
    { t: '…of in een tussenruimte, tussen twee lijnen in.', staff: { clef: 't', notes: [33], noClef: true, spaceHL: [1] } },
    { t: 'Hoe hoger een noot op de balk staat, hoe hoger hij klinkt. Elke stap omhoog is één witte toets naar rechts.', staff: { clef: 't', notes: [28, 29, 30, 31, 32, 33, 34, 35], noClef: true }, keys: { ...KBT }, seq: [28, 29, 30, 31, 32, 33, 34, 35] },
    { t: 'En andersom: omlaag op de balk is naar links op het klavier.', staff: { clef: 't', notes: [35, 34, 33, 32, 31, 30, 29, 28], noClef: true }, keys: { ...KBT }, seq: [35, 34, 33, 32, 31, 30, 29, 28] }
  ] },
  { id: 3, title: 'De vioolsleutel', sub: 'De G, de middelste C en ezelsbruggetjes', scenes: [
    { t: 'Aan het begin van de balk staat een sleutel. Dit is de vioolsleutel, ook wel G-sleutel. Die gebruik je meestal voor de rechterhand.', staff: { clef: 't', notes: [] } },
    { t: 'De krul draait om de tweede lijn van onder. Op die lijn staat de G: je eerste ankernoot.', staff: { clef: 't', notes: [32], names: ['G'], lineHL: [1] }, keys: { ...KBT, hl: [32] }, play: [32] },
    { t: 'Onder de balk, op een eigen kort lijntje, staat de middelste C: je tweede ankernoot.', staff: { clef: 't', notes: [28], names: ['C'] }, keys: { ...KBT, hl: [28] }, play: [28] },
    { t: 'De noten op de lijnen, van onder naar boven: E, G, B, D, F. Bijvoorbeeld: ‘Elke Goede Boer Drinkt Fris’.', staff: { clef: 't', notes: [30, 32, 34, 36, 38], labels: true, lineHL: [0, 1, 2, 3, 4] }, keys: { ...KBT }, seq: [30, 32, 34, 36, 38] },
    { t: 'In de tussenruimtes staan F, A, C, E. Dat spelt het Engelse woord FACE.', staff: { clef: 't', notes: [31, 33, 35, 37], labels: true, spaceHL: [0, 1, 2, 3] }, keys: { ...KBT }, seq: [31, 33, 35, 37] },
    { t: 'Met de G en de middelste C als ankers vind je de rest door te tellen: stapje voor stapje.', staff: { clef: 't', notes: [28, 29, 30, 31, 32], names: ['C', '', '', '', 'G'] }, keys: { ...KBT }, seq: [28, 29, 30, 31, 32] }
  ] },
  { id: 4, title: 'De bassleutel', sub: 'De F en hoe de twee balken aansluiten', scenes: [
    { t: 'Voor de lage noten, meestal de linkerhand, gebruik je de bassleutel. Die heet ook F-sleutel.', staff: { clef: 'b', notes: [] } },
    { t: 'De twee puntjes liggen om de vierde lijn van onder. Op die lijn staat de F: je ankernoot in de bas.', staff: { clef: 'b', notes: [24], names: ['F'], lineHL: [3] }, keys: { ...KBB, hl: [24] }, play: [24] },
    { t: 'Boven de bassleutel, op een eigen lijntje: weer de middelste C. Dezelfde toets als bij de vioolsleutel.', staff: { clef: 'b', notes: [28], names: ['C'] }, keys: { ...KBB, hl: [28] }, play: [28] },
    { t: 'De lijnen, van onder naar boven: G, B, D, F, A. Bijvoorbeeld: ‘Grote Bomen Dragen Fruit Altijd’.', staff: { clef: 'b', notes: [18, 20, 22, 24, 26], labels: true, lineHL: [0, 1, 2, 3, 4] }, keys: { ...KBB }, seq: [18, 20, 22, 24, 26] },
    { t: 'De tussenruimtes: A, C, E, G. Bijvoorbeeld: ‘Alle Koeien Eten Gras’.', staff: { clef: 'b', notes: [19, 21, 23, 25], labels: true, spaceHL: [0, 1, 2, 3] }, keys: { ...KBB }, seq: [19, 21, 23, 25] },
    { t: 'In pianomuziek staan beide balken onder elkaar. Ze sluiten aan via de middelste C: het is één doorlopende rij noten.', staff: { clef: 't', notes: [28, 29, 30, 31, 32] }, staff2: { clef: 'b', notes: [24, 25, 26, 27, 28] }, keys: { lo: 21, hi: 35 }, seq: [24, 25, 26, 27, 28, 29, 30, 31, 32] }
  ] },
  { id: 5, title: 'Hulplijnen', sub: 'Noten boven en onder de balk', scenes: [
    { t: 'Komt een noot boven of onder de balk uit, dan krijgt hij een eigen kort lijntje: een hulplijn. De middelste C ken je al.', staff: { clef: 't', notes: [28, 40], names: ['C', 'A'] }, keys: { ...KB, hl: [28, 40] }, seq: [28, 40] },
    { t: 'Een hulplijn telt gewoon als een extra lijn. Onder de vioolsleutel ga je zo verder omlaag: C, B, A, G.', staff: { clef: 't', notes: [28, 27, 26, 25], labels: true }, keys: { ...KB }, seq: [28, 27, 26, 25] },
    { t: 'Boven de balk werkt het net zo: G, A, B, C. Elke hulplijn of ruimte erbij is weer één toets verder.', staff: { clef: 't', notes: [39, 40, 41, 42], labels: true }, keys: { ...KB }, seq: [39, 40, 41, 42] },
    { t: 'Tip: tel hulplijnen niet los. Tel vanaf de dichtstbijzijnde noot die je kent, zoals de bovenste lijn (F) of de middelste C.', staff: { clef: 't', notes: [38, 40, 42], names: ['F', '', 'C'] }, keys: { ...KB }, seq: [38, 40, 42] }
  ] },
  { id: 6, title: 'Slim lezen', sub: 'Stappen en sprongen in plaats van namen', scenes: [
    { t: 'Je hoeft niet elke noot uit je hoofd te kennen. Kijk vooral naar de afstand tussen twee noten.', staff: { clef: 't', notes: [30, 31] } },
    { t: 'Van een lijn naar de tussenruimte ernaast (of andersom) is een stap: één toets verder.', staff: { clef: 't', notes: [30, 31] }, keys: { ...KBT }, seq: [30, 31] },
    { t: 'Van lijn naar lijn (of ruimte naar ruimte) is een sprong: je slaat één toets over.', staff: { clef: 't', notes: [30, 32] }, keys: { ...KBT }, seq: [30, 32] },
    { t: 'Zo lees je een melodie als een vorm: gelijk, omhoog, omlaag, stap of sprong. Herken je dit begin?', staff: { clef: 't', notes: [30, 30, 31, 32, 32, 31, 30, 29] }, keys: { ...KBT }, seq: [30, 30, 31, 32, 32, 31, 30, 29] },
    { t: 'Combineer dit met je ankernoten (de G, de middelste C en de F in de bas) en je kunt elke noot vinden. Oefen het nu bij Benoemen of Note Rush.', staff: { clef: 't', notes: [28, 32], names: ['C', 'G'] }, keys: { ...KBT, hl: [28, 32] }, play: [28, 32] }
  ] },
  // ---------- Deel 2 · Ritme ----------
  // rhythm = { r: ritme (zie core/rhythm.js), time, counts, tempo, click, countIn, notes, listen }.
  { id: 7, title: 'Maat en maatsoort', sub: 'Tellen in groepjes van vier (of drie)', scenes: [
    { t: 'Muziek heeft een vaste puls, zoals een hartslag: de tel. Luister maar naar de metronoom.', rhythm: { r: 'qr qr qr qr', tempo: 72, showTime: false } },
    { t: 'Tellen we in groepjes, dan heten die groepjes maten. Een maatstreep scheidt de ene maat van de volgende.', rhythm: { r: 'q q q q q q q q', counts: true, tempo: 72 } },
    { t: 'Aan het begin staat de maatsoort. 4/4: het bovenste getal zegt hoeveel tellen er in een maat zitten, het onderste dat een tel een kwartnoot is.', rhythm: { r: 'q q q q', time: [4, 4], counts: true, tempo: 72 } },
    { t: 'De eerste tel van elke maat is de sterkste. Hoor je hem? De metronoom tikt hem hoger.', rhythm: { r: 'q q q q q q q q', counts: true, tempo: 76 } },
    { t: 'In 3/4 tel je tot drie: 1 2 3, 1 2 3. Zo gaat een wals, en ook het Menuet in G van Bach.', rhythm: { r: 'q q q q q q', time: [3, 4], counts: true, tempo: 96 } },
    { t: 'Tel altijd hardop of in je hoofd mee, ook als het moeilijk wordt. Tellen is het geheim van goed ritme.', rhythm: { r: 'q q q q', counts: true, tempo: 72 } }
  ] },

  { id: 8, title: 'Notenwaardes', sub: 'Hele, halve, kwart- en achtste noten', scenes: [
    { t: 'De vorm van een noot zegt hoe lang hij duurt. Een kwartnoot is dicht met een stok: precies één tel.', rhythm: { r: 'q q q q', counts: true, tempo: 72 } },
    { t: 'Een halve noot is open met een stok: twee tellen. Je houdt de toets vast tijdens tel 2.', rhythm: { r: 'h h', counts: true, tempo: 72 } },
    { t: 'Een hele noot is open zonder stok: vier tellen, een hele maat in 4/4.', rhythm: { r: 'w', counts: true, tempo: 72 } },
    { t: 'Een achtste noot heeft een vlaggetje: een halve tel. Twee achtsten krijgen samen een balk. Tel: 1 en 2 en.', rhythm: { r: 'e e e e q q', counts: true, tempo: 66 } },
    { t: 'Elke waarde is de helft van de vorige: een hele = 2 halve = 4 kwarten = 8 achtsten.', rhythm: { r: 'w | h h | q q q q | e e e e e e e e', tempo: 72 } },
    { t: 'Samen in een maat. Speel de noten en tel mee: kort, kort, lang.', rhythm: { r: 'q q h q q h', counts: true, tempo: 72, notes: [28, 29, 30, 30, 29, 28] } }
  ] },

  { id: 9, title: 'Rusten', sub: 'Stiltes tellen net zo goed mee', scenes: [
    { t: 'Een rust is een stilte met een vaste lengte. Je speelt niets, maar je blijft tellen.', rhythm: { r: 'q qr q qr', counts: true, tempo: 72 } },
    { t: 'De kwartrust is een zigzag: één tel stil.', rhythm: { r: 'qr q qr q', counts: true, tempo: 72 } },
    { t: 'De halve rust is een blokje dat op de middelste lijn ligt: twee tellen stil.', rhythm: { r: 'h hr', counts: true, tempo: 72 } },
    { t: 'De hele rust is een blokje dat onder de vierde lijn hangt: een hele maat stil. Ezelsbruggetje: de hele rust hangt, want hij is zwaarder.', rhythm: { r: 'w | wr', counts: true, tempo: 72 } },
    { t: 'De achtste rust lijkt op een 7 met een bolletje: een halve tel stil.', rhythm: { r: 'q er e q q', counts: true, tempo: 66 } },
    { t: 'Tel nu mee en voel de stiltes: speel, speel, stil, speel.', rhythm: { r: 'q q qr q q qr h', counts: true, tempo: 72 } }
  ] },

  { id: 10, title: 'Puntjes en overbindingen', sub: 'Noten langer maken', scenes: [
    { t: 'Een puntje achter een noot maakt hem de helft langer. Een halve noot met puntje duurt 2 + 1 = 3 tellen.', rhythm: { r: 'h. q', counts: true, tempo: 72 } },
    { t: 'In 3/4 vult een halve noot met puntje precies een hele maat.', rhythm: { r: 'h. | h.', time: [3, 4], counts: true, tempo: 90 } },
    { t: 'Een kwartnoot met puntje duurt anderhalve tel. Daarna komt vaak een achtste: lang, kort. Tel: 1 (en) 2 en.', rhythm: { r: 'q. e h', counts: true, tempo: 66 } },
    { t: 'Een boogje tussen twee noten van dezelfde hoogte is een overbinding: je speelt alleen de eerste en houdt vast tot het einde van de tweede.', rhythm: { r: 'h q~ q | h h', counts: true, tempo: 72 } },
    { t: 'Zo kan een noot over de maatstreep heen klinken. Luister: de toon gaat door na de streep.', rhythm: { r: 'q q h~ | h h', counts: true, tempo: 72 } }
  ] },

  { id: 11, title: 'Tellen en de metronoom', sub: 'Gelijkmatig spelen, langzaam beginnen', scenes: [
    { t: 'Een metronoom tikt de tellen voor je. Het tempo is het aantal tikken per minuut: 60 is één per seconde.', rhythm: { r: 'qr qr qr qr', tempo: 60, showTime: false } },
    { t: 'Sneller tempo = meer tikken per minuut. Dit is 100.', rhythm: { r: 'qr qr qr qr qr qr qr qr', tempo: 100, showTime: false } },
    { t: 'Een maat voortellen: de metronoom tikt eerst een maat, jij begint op de volgende 1.', rhythm: { r: 'q q h', counts: true, tempo: 72, countIn: true } },
    { t: 'Tel hardop: "1 en 2 en 3 en 4 en". De "en" helpt je om achtsten precies in het midden te spelen.', rhythm: { r: 'e e q e e q', counts: true, tempo: 60 } },
    { t: 'Gouden regel: oefen een stuk eerst zo langzaam dat je geen fouten maakt. Pas als het drie keer goed gaat, zet je de metronoom iets sneller.', rhythm: { r: 'q q q q | h h', counts: true, tempo: 60 } },
    { t: 'In de oefening hierna tik je zelf het ritme mee. De metronoom telt een maat voor, daarna tik je op elke noot.', rhythm: { r: 'q q h', counts: true, tempo: 72, countIn: true } }
  ] },

  // ---------- Deel 3 · Zwarte toetsen en toonsoorten ----------
  { id: 12, title: 'Kruizen, mollen en herstellingstekens', sub: 'Zwarte toetsen op de notenbalk', scenes: [
    { t: 'Tot nu toe speelde je alleen witte toetsen. De zwarte toetsen hebben geen eigen plek op de balk: ze lenen de plek van een witte buurtoets.', keys: { ...KBT, hlBlack: [28, 29, 31, 32, 33, 35, 36, 38, 39, 40] } },
    { t: 'Van een toets naar de allerdichtstbijzijnde toets, wit of zwart, is een halve toon. Dat is de kleinste stap op de piano.', staff: { clef: 't', notes: [28, '28#'], names: ['C', 'C♯'] }, keys: { ...KBT }, seq: [28, '28#'] },
    { t: 'Een kruis (♯) maakt een noot een halve toon hoger. F met een kruis heet F♯ (fis): de zwarte toets rechts van de F.', staff: { clef: 't', notes: [31, '31#'], names: ['F', 'F♯'] }, keys: { ...KBT, hl: [31, '31#'] }, seq: [31, '31#'] },
    { t: 'Een mol (♭) maakt een noot een halve toon lager. B met een mol heet B♭ (bes): de zwarte toets links van de B.', staff: { clef: 't', notes: [34, '34b'], names: ['B', 'B♭'] }, keys: { ...KBT, hl: [34, '34b'] }, seq: [34, '34b'] },
    { t: 'Elke zwarte toets heeft dus twee namen. F♯ en G♭ zijn dezelfde toets. Welke naam er staat, hangt af van het stuk.', staff: { clef: 't', notes: ['31#', '32b'], names: ['F♯', 'G♭'] }, keys: { ...KBT, hl: ['31#'] }, seq: ['31#', '32b'] },
    { t: 'Let op: tussen E en F en tussen B en C zit geen zwarte toets. Daar is de stap van wit naar wit al een halve toon.', staff: { clef: 't', notes: [30, 31, 34, 35], labels: true }, keys: { ...KBT, hl: [30, 31, 34, 35] }, seq: [30, 31, 34, 35] },
    { t: 'Een kruis of mol geldt tot het einde van de maat. Wil je in dezelfde maat weer de gewone F, dan staat er een herstellingsteken (♮) voor.', staff: { clef: 't', notes: ['31#', 32, '31n'], names: ['F♯', 'G', 'F'] }, keys: { ...KBT }, seq: ['31#', 32, '31n'] }
  ] },

  { id: 13, title: 'Voortekening en toonsoort', sub: 'Tekens die voor het hele stuk gelden', scenes: [
    { t: 'Staan er kruizen of mollen direct na de sleutel, dan heet dat de voortekening. Die geldt voor het hele stuk, in elk octaaf.', staff: { clef: 't', notes: [], key: ['38#'], keyHL: true } },
    { t: 'Dit kruis staat op de bovenste lijn: de F. Dus elke F wordt F♯, ook de F onderin de balk, zonder dat er nog een kruis voor staat.', staff: { clef: 't', notes: [31, 38], names: ['F♯', 'F♯'], key: ['38#'] }, keys: { ...KB, hl: ['31#', '38#'] }, seq: ['31#', '38#'] },
    { t: 'De voortekening vertelt in welke toonsoort de muziek staat. Eén kruis (F♯) is G-groot: daar voelt de G als ‘thuis’. Het Menuet in G staat hierin.', staff: { clef: 't', notes: [32], names: ['G'], key: ['38#'] }, keys: { ...KBT, hl: [32, 34, 36] }, play: [32, 34, 36] },
    { t: 'Twee kruizen, F♯ en C♯, is D-groot.', staff: { clef: 't', notes: [29], names: ['D'], key: ['38#', '35#'] }, keys: { ...KBT, hl: [29, '31#', 33] }, play: [29, '31#', 33] },
    { t: 'Eén mol, op de middelste lijn, is B♭: dat is F-groot.', staff: { clef: 't', notes: [31], names: ['F'], key: ['34b'] }, keys: { ...KBT, hl: [31, 33, 35] }, play: [31, 33, 35] },
    { t: 'Geen kruizen en geen mollen: dat is C-groot. Alleen witte toetsen, zoals je tot nu toe speelde.', staff: { clef: 't', notes: [28], names: ['C'] }, keys: { ...KBT, hl: [28, 30, 32] }, play: [28, 30, 32] },
    { t: 'Tip: kijk vóór je begint eerst naar de voortekening en zeg hardop wat anders is: ‘alle F’s worden F♯’. Dan vergeet je het niet tijdens het spelen.', staff: { clef: 't', notes: [], key: ['38#'], keyHL: true } }
  ] },

  { id: 14, title: 'Toonladders', sub: 'Hele en halve stappen, C-, G- en F-groot', scenes: [
    { t: 'Een toonladder is een rij van acht noten, stap voor stap omhoog, van de grondtoon tot dezelfde noot een octaaf hoger. Dit is C-groot.', staff: { clef: 't', notes: [28, 29, 30, 31, 32, 33, 34, 35] }, keys: { ...KBT }, seq: [28, 29, 30, 31, 32, 33, 34, 35] },
    { t: 'Een hele toon is twee halve tonen: je slaat precies één toets over, wit of zwart. Van C naar D sla je de C♯ over.', staff: { clef: 't', notes: [28, 29], names: ['C', 'D'] }, keys: { ...KBT, hl: [28, 29], hlBlack: [28] }, seq: [28, 29] },
    { t: 'Elke grote toonladder heeft hetzelfde patroon: heel, heel, half, heel, heel, heel, half.', staff: { clef: 't', notes: [28, 29, 30, 31, 32, 33, 34, 35], labels: true }, keys: { ...KBT }, seq: [28, 29, 30, 31, 32, 33, 34, 35] },
    { t: 'In C-groot vallen de halve stappen precies op E–F en B–C, waar geen zwarte toets tussen zit. Daarom heeft C-groot alleen witte toetsen.', staff: { clef: 't', notes: [30, 31, 34, 35], labels: true }, keys: { ...KBT, hl: [30, 31, 34, 35] }, seq: [30, 31, 34, 35] },
    { t: 'Begin je hetzelfde patroon op de G, dan moet de zevende noot F♯ zijn. Daarom heeft G-groot één kruis.', staff: { clef: 't', notes: [32, 33, 34, 35, 36, 37, '38#', 39], labels: true }, keys: { lo: 28, hi: 42, hl: ['38#'] }, seq: [32, 33, 34, 35, 36, 37, '38#', 39] },
    { t: 'Begin je op de F, dan moet de vierde noot B♭ zijn, anders klopt de halve stap niet. Daarom heeft F-groot één mol.', staff: { clef: 't', notes: [31, 32, 33, '34b', 35, 36, 37, 38], labels: true }, keys: { lo: 28, hi: 42, hl: ['34b'] }, seq: [31, 32, 33, '34b', 35, 36, 37, 38] },
    { t: 'Vingers bij C-groot, rechterhand: 1 2 3 op C D E, dan de duim onderdoor naar de F, en verder 1 2 3 4 5. Speel langzaam en gelijk; elke dag even is de beste vingeroefening.', staff: { clef: 't', notes: [28, 29, 30, 31, 32, 33, 34, 35] }, keys: { ...KBT, fingers: { 28: 1, 29: 2, 30: 3, 31: 1, 32: 2, 33: 3, 34: 4, 35: 5 } }, seq: [28, 29, 30, 31, 32, 33, 34, 35] }
  ] }

];

/** Titel van een les. */
export const titleOf = id => (LESSONS.find(l => l.id === id) || {}).title || '';
