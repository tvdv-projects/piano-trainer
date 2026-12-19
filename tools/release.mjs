// Release: versie ophogen op alle plekken in één keer.
//   node tools/release.mjs "Wat er nieuw is"        → volgende versie
//   node tools/release.mjs --check                  → controleert alleen of alle versienummers gelijk zijn
// Werkt bij: site/version.json, APP_VERSION in site/js/app/version.js, alle ?v=N in site/ (HTML, JS) en CHANGELOG.md.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, 'site');
const files = dir => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : [p]; });
const sources = files(site).filter(p => /\.(js|html)$/.test(p) && !p.endsWith('sw.js'));

const current = JSON.parse(readFileSync(join(site, 'version.json'), 'utf8')).version;
const found = new Set();
for (const p of sources) for (const m of readFileSync(p, 'utf8').matchAll(/\?v=(\d+)/g)) found.add(+m[1]);
const appV = +readFileSync(join(site, 'js/app/version.js'), 'utf8').match(/APP_VERSION = (\d+)/)[1];
found.add(appV);

if (process.argv.includes('--check')) {
  const ok = found.size === 1 && found.has(current);
  console.log(ok ? `Alles op versie ${current}.` : `Niet gelijk: version.json ${current}, gevonden ${[...found].join(', ')}`);
  process.exit(ok ? 0 : 1);
}

const note = process.argv.slice(2).join(' ').trim();
if (!note) { console.error('Geef een korte omschrijving mee: node tools/release.mjs "Wat er nieuw is"'); process.exit(1); }
const next = current + 1;
let n = 0;
for (const p of sources) {
  const s = readFileSync(p, 'utf8'), t = s.replace(/\?v=\d+/g, `?v=${next}`);
  if (t !== s) { writeFileSync(p, t); n++; }
}
const vp = join(site, 'js/app/version.js');
writeFileSync(vp, readFileSync(vp, 'utf8').replace(/APP_VERSION = \d+/, `APP_VERSION = ${next}`));
writeFileSync(join(site, 'version.json'), JSON.stringify({ version: next }) .replace('{', '{ ').replace('}', ' }') + '\n');
const cl = join(root, 'CHANGELOG.md'), d = new Date(), pad = n => String(n).padStart(2, '0');
const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // lokale datum
writeFileSync(cl, readFileSync(cl, 'utf8').replace('# Changelog\n', `# Changelog\n\n## Versie ${next} — ${date}\n- ${note}\n`));
console.log(`Versie ${next}: ${n} bestanden bijgewerkt, plus version.json, app/version.js en CHANGELOG.md.`);
