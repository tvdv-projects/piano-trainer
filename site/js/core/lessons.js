// Uitleg: korte geanimeerde lessen. Elke les is een reeks scènes.
// Een scène: t = tekst; staff = { clef, notes, ...opties voor drawStaff }; staff2 = tweede balk (bas);
// keys = { lo, hi, hl: [witte toetsen], hlBlack: [witte toets waarna de zwarte oplicht], labels };
// seq = noten die na elkaar oplichten en klinken (op balk en klavier); play = noten die samen klinken.
// Diatonische index: C4 (middelste C) = 28, D4 = 29 … B4 = 34, C5 = 35. Bas: G2 = 18 … C4 = 28.

const KB = { lo: 21, hi: 42 };             // C3 tot C6
const KBT = { lo: 28, hi: 42 };            // C4 tot C6
const KBB = { lo: 14, hi: 28 };            // C2 tot C4

export const PARTS = [
  { title: 'Deel 1 · De basis (met techniek)', ready: true },
  { title: 'Deel 2 · Ritme', ready: false, items: ['Maat en maatsoort', 'Notenwaardes', 'Rusten', 'Puntjes en overbindingen', 'Tellen en de metronoom'] },
  { title: 'Deel 3 · Zwarte toetsen en toonsoorten', ready: false, items: ['Kruizen, mollen en herstellingstekens', 'Voortekening en toonsoort', 'Toonladders'] },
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
  ] }
];

/** Titel van een les. */
export const titleOf = id => (LESSONS.find(l => l.id === id) || {}).title || '';
