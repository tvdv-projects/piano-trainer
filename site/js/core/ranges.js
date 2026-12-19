// Fases uit het leerplan en de bijbehorende notenbereiken.
// Een bereik is [sleutel, laagste, hoogste]: 't' = vioolsleutel, 'b' = bassleutel.
export const PHASES = {
  '1': [['t', 28, 32]],
  '2': [['t', 28, 35]],
  '3': [['b', 18, 28]],
  '4': [['t', 28, 35], ['b', 18, 28]]
};
export const KID_RANGE = [['t', 28, 32]];


/** Bereiken voor de huidige instellingen (kinderstand gaat voor). */
export const rangesFor = settings => (settings.kid ? KID_RANGE : PHASES[settings.phase] || PHASES['1']);
