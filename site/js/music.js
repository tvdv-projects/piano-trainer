// Noten als diatonische index: C4 (middelste C) = 28, D4 = 29, ... B4 = 34, C5 = 35.
// index % 7 geeft de notennaam: 0 = C, 1 = D, ... 6 = B.
export const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

// Bereiken per fase: [sleutel, laagste, hoogste]. 't' = vioolsleutel, 'b' = bassleutel.
export const PHASES = {
  '1': [['t', 28, 32]],
  '2': [['t', 28, 35]],
  '3': [['b', 18, 28]],
  '4': [['t', 28, 35], ['b', 18, 28]]
};
export const KID_RANGE = [['t', 28, 32]];

// Ode an die Freude, eerste acht maten.
export const ODE = [30,30,31,32, 32,31,30,29, 28,28,29,30, 30,29,29,
                    30,30,31,32, 32,31,30,29, 28,28,29,30, 29,28,28];

// Onderste lijn: E4 (30) in de vioolsleutel, G2 (18) in de bassleutel.
const BOTTOM = { t: 30, b: 18 };

// Tekent een notenbalk met noten. current = index van de noot die nu aan de beurt is.
export function drawStaff(svg, notes, clef, { labels = false, current = -1, done = -1 } = {}) {
  const base = BOTTOM[clef], by = 100;
  let s = '';
  for (let i = 0; i < 5; i++) {
    const y = by - i * 10;
    s += `<line x1="10" x2="330" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".55" stroke-width="1"/>`;
  }
  s += `<text x="12" y="36" font-size="13" fill="currentColor" opacity=".7">${clef === 't' ? 'Vioolsleutel' : 'Bassleutel'}</text>`;
  const n = notes.length;
  const sp = n > 1 ? Math.min(38, 280 / n) : 0;
  const x0 = n > 1 ? 170 - sp * (n - 1) / 2 : 170;
  notes.forEach((idx, i) => {
    const x = x0 + i * sp, y = by - 5 * (idx - base);
    // Hulplijn voor de middelste C (onder de vioolsleutel, boven de bassleutel).
    if ((clef === 't' && idx <= 28) || (clef === 'b' && idx >= 28)) {
      const ly = by - 5 * (28 - base);
      s += `<line x1="${x - 11}" x2="${x + 11}" y1="${ly}" y2="${ly}" stroke="currentColor" stroke-width="1.2"/>`;
    }
    const fill = i === current ? 'var(--acc)' : (i <= done ? 'var(--ok)' : 'currentColor');
    s += `<ellipse cx="${x}" cy="${y}" rx="7" ry="5.2" fill="${fill}" transform="rotate(-18 ${x} ${y})"/>`;
    if (labels) s += `<text x="${x}" y="140" text-anchor="middle" font-size="15" font-weight="700" fill="var(--acc)">${NAMES[idx % 7]}</text>`;
  });
  svg.innerHTML = s;
}

export const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

// Een korte melodie die in kleine stapjes beweegt, binnen het bereik.
export function randomLine(lo, hi, length = 6) {
  let v = rand(lo, hi);
  const line = [];
  for (let i = 0; i < length; i++) {
    line.push(v);
    const step = [-2, -1, -1, 1, 1, 2][rand(0, 5)];
    v = Math.max(lo, Math.min(hi, v + step));
  }
  return line;
}
