// Oefening bij elke les: een configuratie van een bestaand oefeningstype.
// mode: 'name' (benoemen), 'play' (spelen, regels) of 'rush' (losse noten). goal = aantal goede noten.
// piano: true = antwoorden op het schermklavier.
export const PRACTICE = {
  0: { mode: 'play', ranges: [['t', 28, 32]], goal: 20, hint: 'Speel met vinger 1 tot en met 5 op C tot en met G. Ronde vingers, ontspannen pols.' },
  1: { mode: 'name', ranges: [['t', 28, 35]], goal: 15, piano: true, hint: 'Zoek de juiste toets op het klavier. Tip: de C staat links van de twee zwarte toetsen.' },
  2: { mode: 'name', ranges: [['t', 28, 32]], goal: 20, hint: 'Lijn of tussenruimte? Tel vanaf de middelste C.' },
  3: { mode: 'name', ranges: [['t', 28, 38]], goal: 25, hint: 'Gebruik je ankernoten: de middelste C en de G.' },
  6: { mode: 'play', ranges: [['t', 28, 33]], goal: 24, hint: 'Lees de vorm: stap of sprong, omhoog of omlaag.' },
  5: { mode: 'name', ranges: [['t', 25, 28], ['t', 38, 42]], goal: 20, hint: 'Tel vanaf een noot die je kent: de middelste C of de bovenste lijn (F).' },
  4: { mode: 'name', ranges: [['b', 18, 28]], goal: 25, hint: 'Ankernoten in de bas: de F tussen de puntjes en de middelste C erboven.' },
  // Deel 2 · Ritme: tik het ritme mee (level = welke bouwstenen; zie core/rhythm.js).
  7: { mode: 'rhythm', level: 'values', ranges: [['t', 28, 35]], goal: 5, hint: 'Tik 5 maten goed: hele, halve en kwartnoten. Tel in je hoofd mee met de metronoom.' },
  8: { mode: 'rhythm', level: 'values', ranges: [['t', 28, 35]], goal: 6, hint: 'Een halve noot is één tik en dan een tel wachten. Een hele noot: één tik en drie tellen wachten.' },
  9: { mode: 'rhythm', level: 'rests', ranges: [['t', 28, 35]], goal: 6, hint: 'Bij een rust tik je niet, maar je blijft wel tellen.' },
  10: { mode: 'rhythm', level: 'dots', ranges: [['t', 28, 35]], goal: 6, hint: 'Een puntje maakt de noot de helft langer: wacht iets langer voor je verder tikt.' },
  11: { mode: 'rhythm', level: 'eighths', ranges: [['t', 28, 35]], goal: 6, hint: 'Tel "1 en 2 en": twee achtsten tik je op de tel en op de "en".' },
  // Deel 3 · Zwarte toetsen: benoemen op het klavier mét zwarte toetsen.
  // acc = losse kruizen en mollen; keySig = lijst met voortekeningen waarvan er per noot één wordt gekozen.
  12: { mode: 'name', acc: true, ranges: [['t', 28, 35]], goal: 15, piano: true, hint: 'Kruis: de zwarte toets rechts ervan. Mol: de zwarte toets links ervan. Zonder teken: de witte toets.' },
  13: { mode: 'name', keySig: [['38#']], ranges: [['t', 28, 38]], goal: 15, piano: true, hint: 'Eerst naar de voortekening kijken: elke F is nu F♯, ook zonder kruis ervoor.' },
  14: { mode: 'name', keySig: [['38#'], ['34b']], ranges: [['t', 28, 38]], goal: 20, piano: true, hint: 'G-groot (één kruis): F wordt F♯. F-groot (één mol): B wordt B♭. Kijk bij elke noot naar de voortekening.' }
};
