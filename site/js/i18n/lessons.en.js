// Engelse lesinhoud: per les de titel, de ondertitel en de tekst per scène (zelfde volgorde als core/lessons.js),
// plus de titels van de delen, de oefenhints, liedjestitels en teksten die via een variabele worden vertaald.
// tools/i18n-check.mjs controleert dat elke les even veel scènes heeft.

export const PARTS_EN = [
  { title: 'Part 1 · The basics (with technique)' },
  { title: 'Part 2 · Rhythm' },
  { title: 'Part 3 · Black keys and keys' },
  { title: 'Part 4 · Harmony', items: ['Intervals', 'Chords'] },
  { title: 'Part 5 · Really playing', items: ['Fingering', 'Two hands', 'Dynamics', 'Articulation', 'Repeat signs and tempo', 'The pedal', 'Ornaments'] }
];

export const LESSONS_EN = {
  0: { title: 'Hand position and fingers', sub: 'Curved fingers, relaxed wrist and finger numbers', scenes: [
    'Before you play: sit up straight, with your forearms at about the height of the keys. Keep your shoulders low and relaxed.',
    'Hold your hand as if you are holding a small ball: curved fingers, playing with your fingertips. Not with flat fingers.',
    'Your wrist stays loose and roughly in line with your hand: don’t let it sag and don’t push it up.',
    'Your fingers have numbers: the thumb is 1, the index finger 2, the middle finger 3, the ring finger 4 and the little finger 5. That goes for both hands.',
    'In the starting position your right thumb rests on middle C. Each finger gets its own key: C, D, E, F, G.',
    'Your left hand mirrors it: the little finger (5) on the C below, the thumb (1) on the G.',
    'Do you feel tension in your hand, wrist or shoulders? Stop for a moment, shake your hands loose and start again. Slow and relaxed is faster than fast and tense.'
  ] },
  1: { title: 'The keyboard', sub: 'Groups of black keys, the C and the octave', scenes: [
    'A piano keyboard keeps repeating the same pattern: white keys with groups of black keys in between.',
    'Look at the black keys. They come in groups of two…',
    '…and in groups of three.',
    'The white key just to the left of each group of two is a C.',
    'Then come D, E, F, G, A and B. After the B it starts again at C.',
    'From one C to the next is an octave: eight white keys. They sound like the same note, only higher.',
    'The C closest to the middle of the keyboard is called middle C. That is almost always where you start.'
  ] },
  2: { title: 'The staff', sub: 'Lines, spaces and high or low', scenes: [
    'Music is written on a staff. It has five lines.',
    'Between the lines there are four spaces.',
    'A note sits on a line: the line runs right through the note…',
    '…or in a space, between two lines.',
    'The higher a note is on the staff, the higher it sounds. Each step up is one white key to the right.',
    'And the other way round: down on the staff is to the left on the keyboard.'
  ] },
  3: { title: 'The treble clef', sub: 'The G, middle C and memory aids', scenes: [
    'At the start of the staff there is a clef. This is the treble clef, also called the G clef. You usually use it for the right hand.',
    'The curl wraps around the second line from the bottom. On that line sits the G: your first anchor note.',
    'Below the staff, on its own short line, sits middle C: your second anchor note.',
    'The notes on the lines, from bottom to top: E, G, B, D, F. For example: ‘Every Good Boy Does Fine’.',
    'In the spaces are F, A, C, E. That spells the word FACE.',
    'With the G and middle C as anchors you find the rest by counting: step by step.'
  ] },
  4: { title: 'The bass clef', sub: 'The F and how the two staves connect', scenes: [
    'For the low notes, usually the left hand, you use the bass clef. It is also called the F clef.',
    'The two dots sit around the fourth line from the bottom. On that line is the F: your anchor note in the bass.',
    'Above the bass clef, on its own short line: middle C again. The same key as in the treble clef.',
    'The lines, from bottom to top: G, B, D, F, A. For example: ‘Good Boys Do Fine Always’.',
    'The spaces: A, C, E, G. For example: ‘All Cows Eat Grass’.',
    'In piano music both staves are written one above the other. They connect through middle C: it is one continuous row of notes.'
  ] },
  5: { title: 'Ledger lines', sub: 'Notes above and below the staff', scenes: [
    'When a note goes above or below the staff, it gets its own short line: a ledger line. You already know middle C.',
    'A ledger line simply counts as an extra line. Below the treble clef you go further down like this: C, B, A, G.',
    'Above the staff it works the same way: G, A, B, C. Each extra ledger line or space is one more key.',
    'Tip: don’t count ledger lines on their own. Count from the nearest note you know, like the top line (F) or middle C.'
  ] },
  6: { title: 'Smart reading', sub: 'Steps and skips instead of names', scenes: [
    'You don’t have to know every note by heart. Look mainly at the distance between two notes.',
    'From a line to the space next to it (or the other way round) is a step: one key further.',
    'From line to line (or space to space) is a skip: you skip one key.',
    'This way you read a melody as a shape: same, up, down, step or skip. Do you recognise this opening?',
    'Combine this with your anchor notes (the G, middle C and the F in the bass) and you can find any note. Practise it now in Name it or Note Rush.'
  ] },
  7: { title: 'Bars and time signature', sub: 'Counting in groups of four (or three)', scenes: [
    'Music has a steady pulse, like a heartbeat: the beat. Just listen to the metronome.',
    'When we count in groups, those groups are called bars. A bar line separates one bar from the next.',
    'At the start is the time signature. 4/4: the top number says how many beats there are in a bar, the bottom one that a beat is a quarter note.',
    'The first beat of each bar is the strongest. Can you hear it? The metronome clicks it higher.',
    'In 3/4 you count to three: 1 2 3, 1 2 3. That is how a waltz goes, and also Bach’s Minuet in G.',
    'Always count along, out loud or in your head, even when it gets hard. Counting is the secret of good rhythm.'
  ] },
  8: { title: 'Note values', sub: 'Whole, half, quarter and eighth notes', scenes: [
    'The shape of a note tells you how long it lasts. A quarter note is filled in with a stem: exactly one beat.',
    'A half note is open with a stem: two beats. You hold the key down during beat 2.',
    'A whole note is open without a stem: four beats, a whole bar in 4/4.',
    'An eighth note has a flag: half a beat. Two eighths together get a beam. Count: 1 and 2 and.',
    'Each value is half of the one before: one whole = 2 halves = 4 quarters = 8 eighths.',
    'Together in a bar. Play the notes and count along: short, short, long.'
  ] },
  9: { title: 'Rests', sub: 'Silences count just as much', scenes: [
    'A rest is a silence with a fixed length. You play nothing, but you keep counting.',
    'The quarter rest is a zigzag: one beat of silence.',
    'The half rest is a little block sitting on the middle line: two beats of silence.',
    'The whole rest is a little block hanging below the fourth line: a whole bar of silence. Memory aid: the whole rest hangs, because it is heavier.',
    'The eighth rest looks like a 7 with a little ball: half a beat of silence.',
    'Now count along and feel the silences: play, play, rest, play.'
  ] },
  10: { title: 'Dots and ties', sub: 'Making notes longer', scenes: [
    'A dot after a note makes it half as long again. A dotted half note lasts 2 + 1 = 3 beats.',
    'In 3/4 a dotted half note fills exactly one whole bar.',
    'A dotted quarter note lasts one and a half beats. It is often followed by an eighth: long, short. Count: 1 (and) 2 and.',
    'A curve between two notes of the same pitch is a tie: you only play the first one and hold it until the end of the second.',
    'That way a note can sound across the bar line. Listen: the note carries on after the line.'
  ] },
  11: { title: 'Counting and the metronome', sub: 'Playing evenly, starting slowly', scenes: [
    'A metronome clicks the beats for you. The tempo is the number of clicks per minute: 60 is one per second.',
    'Faster tempo = more clicks per minute. This is 100.',
    'A count-in: the metronome clicks one bar first, and you start on the next 1.',
    'Count out loud: "1 and 2 and 3 and 4 and". The "and" helps you play eighths exactly in the middle.',
    'Golden rule: first practise a piece so slowly that you make no mistakes. Only when it goes right three times do you set the metronome a bit faster.',
    'In the next exercise you tap the rhythm yourself. The metronome counts one bar in, then you tap on every note.'
  ] },
  12: { title: 'Sharps, flats and naturals', sub: 'Black keys on the staff', scenes: [
    'So far you have only played white keys. The black keys don’t have their own place on the staff: they borrow the place of a neighbouring white key.',
    'From one key to the very nearest key, white or black, is a semitone. That is the smallest step on the piano.',
    'A sharp (♯) makes a note a semitone higher. F with a sharp is called F♯ (F sharp): the black key to the right of the F.',
    'A flat (♭) makes a note a semitone lower. B with a flat is called B♭ (B flat): the black key to the left of the B.',
    'So every black key has two names. F♯ and G♭ are the same key. Which name you see depends on the piece.',
    'Watch out: between E and F and between B and C there is no black key. There, the step from white to white is already a semitone.',
    'A sharp or flat lasts until the end of the bar. If you want the ordinary F again in the same bar, there is a natural sign (♮) in front of it.'
  ] },
  13: { title: 'Key signature and key', sub: 'Signs that apply to the whole piece', scenes: [
    'When sharps or flats are written right after the clef, that is called the key signature. It applies to the whole piece, in every octave.',
    'This sharp is on the top line: the F. So every F becomes F♯, including the F at the bottom of the staff, without another sharp in front of it.',
    'The key signature tells you which key the music is in. One sharp (F♯) is G major: there the G feels like ‘home’. The Minuet in G is in this key.',
    'Two sharps, F♯ and C♯, is D major.',
    'One flat, on the middle line, is B♭: that is F major.',
    'No sharps and no flats: that is C major. Only white keys, the way you have played so far.',
    'Tip: before you start, look at the key signature first and say out loud what is different: ‘all F’s become F♯’. Then you won’t forget while playing.'
  ] },
  14: { title: 'Scales', sub: 'Whole and half steps, C, G and F major', scenes: [
    'A scale is a row of eight notes, step by step upwards, from the keynote to the same note an octave higher. This is C major.',
    'A whole tone is two semitones: you skip exactly one key, white or black. From C to D you skip the C♯.',
    'Every major scale has the same pattern: whole, whole, half, whole, whole, whole, half.',
    'In C major the half steps fall exactly on E–F and B–C, where there is no black key in between. That is why C major has only white keys.',
    'If you start the same pattern on G, the seventh note has to be F♯. That is why G major has one sharp.',
    'If you start on F, the fourth note has to be B♭, otherwise the half step is in the wrong place. That is why F major has one flat.',
    'Fingering for C major, right hand: 1 2 3 on C D E, then the thumb passes under to the F, and on with 1 2 3 4 5. Play slowly and evenly; a little every day is the best finger exercise there is.'
  ] }
};

export const HINTS_EN = {
  0: 'Play with fingers 1 to 5 on C to G. Curved fingers, relaxed wrist.',
  1: 'Find the right key on the keyboard. Tip: the C is to the left of the two black keys.',
  2: 'Line or space? Count from middle C.',
  3: 'Use your anchor notes: middle C and the G.',
  4: 'Anchor notes in the bass: the F between the dots and middle C above it.',
  5: 'Count from a note you know: middle C or the top line (F).',
  6: 'Read the shape: step or skip, up or down.',
  7: 'Tap 5 bars correctly: whole, half and quarter notes. Count along with the metronome in your head.',
  8: 'A half note is one tap and then wait one beat. A whole note: one tap and wait three beats.',
  9: 'On a rest you don’t tap, but you keep counting.',
  10: 'A dot makes the note half as long again: wait a little longer before you tap again.',
  11: 'Count "1 and 2 and": you tap two eighths on the beat and on the "and".',
  12: 'Sharp: the black key to the right. Flat: the black key to the left. No sign: the white key.',
  13: 'Look at the key signature first: every F is now F♯, even without a sharp in front of it.',
  14: 'G major (one sharp): F becomes F♯. F major (one flat): B becomes B♭. Check the key signature for every note.'
};

// Liedjes: titels die anders heten in het Engels (dezelfde melodie), en de groepen.
export const SONGS_EN = {
  titles: { ode: 'Ode to Joy (Beethoven)', morgen: 'Morning Mood (Grieg)', brahms: 'Lullaby (Brahms)', largo: 'Largo from the New World (Dvořák)', jingle: 'Jingle Bells (chorus)',
    kortjakje: 'Twinkle, Twinkle, Little Star', eendjes: 'All the Little Ducklings (Dutch children’s song)', jacob: 'Frère Jacques' },
  groups: { Klassiek: 'Classical', Feest: 'Celebration', Kinderliedjes: 'Children’s songs' }
};

// Teksten die in de code via een variabele naar t() gaan; i18n/en.js moet ze kennen.
export const INDIRECT = [
  'Note Rush', 'Spelen', 'Benoemen', 'Gehoor', 'Ritme',                         // oefeningen (practice/shared.js)
  'Super!', 'Goed zo!', 'Top!', 'Knap!', 'Yes!',                                // kinderstand
  'E-piano (Rhodes-stijl)', 'E-piano (Wurlitzer-stijl)', 'Klavecimbel', 'Orgel', 'Speeldoos', 'Marimba', // klanken
  'Kruizen en mollen', 'Hulplijnen', 'De bassleutel', 'De vioolsleutel',        // onderwerpen (notestats)
  'middelste C', 'G (tweede lijn)', 'C (derde ruimte)', 'F (bovenste lijn)', 'hoge C', 'lage C', 'G (onderste lijn)', 'C (tweede ruimte)', 'F (tussen de puntjes)',
  'één stap', 'twee stappen', 'drie stappen', 'vier stappen', '{n} stappen',
  'week 3–4', 'week 5–6 (bassleutel)', 'week 7–8',                              // fases (core/path.js)
  'Nieuw: de bassleutel',                                                       // concept (practice/index.js)
  'lastig', 'wankel', 'gaat goed', 'nog te weinig gezien',                      // oordeel (notes.js)
  ' (bas)', ' (gehoor)', 'Versie', '{s} boven de {x}', '{s} onder de {x}', 'Pianotraining',
  // meldingen via setMsg (settings.js) en foutmeldingen van core/backup.js
  'Gekopieerd. Plak het ergens om te bewaren, of in de app op een ander apparaat.',
  'Kopiëren lukte niet. De back-up staat in het tekstvak: selecteer en kopieer hem zelf.',
  'Bestand gedownload.', 'Plak eerst een back-up in het tekstvak.',
  'Dit is geen geldige back-up.', 'Dit is geen back-up van Pianotraining.',
  'Deze back-up komt uit een nieuwere versie. Ververs de app en probeer opnieuw.'
];
