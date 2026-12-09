// Versionierte Assets (tools/versionen.mjs, 1.6.4): ?v=<Hash> an allen Verweisen auf Skripte und Stile, damit der Server sie
// unveränderlich ausliefern darf. Geprüft am Mini-Baum: Umschreiben, Stabilität des Hashs, Prüfung auf vergessene Verweise.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { versioniere, pruefeVersionen, versionsHash } from '../tools/versionen.mjs';

function baum(dateien) {
  const out = mkdtempSync(join(tmpdir(), 'versionen-'));
  for (const [rel, inhalt] of Object.entries(dateien)) { mkdirSync(join(out, rel, '..'), { recursive: true }); writeFileSync(join(out, rel), inhalt); }
  return out;
}
const MINI = () => ({
  'index.html': '<link rel="stylesheet" href="assets/style.css"><script type="module" src="assets/app.js"></script><link rel="icon" href="assets/favicon.svg">',
  'eidl/a/index.html': '<link rel="stylesheet" href="../../assets/style.css"><link rel="stylesheet" href="../../assets/katex/katex.min.css"><script type="module" src="../../assets/app.js"></script>',
  'assets/app.js': "import { t } from './i18n.js';\nimport { x } from './engine.js';\nconst d = await import('./karte-geo.js');",
  'assets/i18n.js': 'export const t = 1;', 'assets/engine.js': 'export const x = 1;', 'assets/karte-geo.js': 'export const g = 1;',
  'assets/insel.js': "fetch('../../assets/karte-symbole.svg'); fetch('../../assets/karte-symbole.json');",
  'assets/style.css': 'body{}', 'assets/favicon.svg': '<svg/>', 'assets/katex/katex.min.css': '.k{}',
  'assets/karte-symbole.svg': '<svg/>', 'assets/karte-symbole.json': '{}',
});

test('Verweise in Seiten, Importen und Abrufen bekommen dieselbe Version, Bilder und Schriften nicht', () => {
  const out = baum(MINI());
  try {
    const v = versioniere(out);
    assert.match(v, /^[0-9a-f]{10}$/);
    const lies = (f) => readFileSync(join(out, f), 'utf8');
    assert.match(lies('index.html'), new RegExp(`href="assets/style\\.css\\?v=${v}"`));
    assert.match(lies('index.html'), new RegExp(`src="assets/app\\.js\\?v=${v}"`));
    assert.match(lies('index.html'), /href="assets\/favicon\.svg"/);   // keine Version
    assert.match(lies('eidl/a/index.html'), new RegExp(`href="\\.\\./\\.\\./assets/katex/katex\\.min\\.css\\?v=${v}"`));
    assert.match(lies('assets/app.js'), new RegExp(`from './i18n\\.js\\?v=${v}'`));
    assert.match(lies('assets/app.js'), new RegExp(`import\\('./karte-geo\\.js\\?v=${v}'\\)`));
    assert.match(lies('assets/insel.js'), new RegExp(`assets/karte-symbole\\.svg\\?v=${v}'`));
    assert.deepEqual(pruefeVersionen(out, v), []);
  } finally { rmSync(out, { recursive: true, force: true }); }
});

test('der Hash hängt am Inhalt der Assets, nicht an HTML oder Bildern', () => {
  const a = baum(MINI()), b = baum({ ...MINI(), 'index.html': '<p>anders</p>', 'assets/favicon.svg': '<svg>anders</svg>' }), c = baum({ ...MINI(), 'assets/style.css': 'body{color:red}' });
  try {
    assert.equal(versionsHash(a), versionsHash(b));
    assert.notEqual(versionsHash(a), versionsHash(c));
  } finally { for (const d of [a, b, c]) rmSync(d, { recursive: true, force: true }); }
});

test('Prüfung findet einen Verweis ohne Version und einen mit falscher', () => {
  const out = baum(MINI());
  try {
    const v = versioniere(out);
    writeFileSync(join(out, 'neu.html'), '<script src="assets/app.js"></script><link href="assets/style.css?v=0000000000" rel="stylesheet">');
    writeFileSync(join(out, 'assets', 'fremd.js'), "import './engine.js';");
    const f = pruefeVersionen(out, v).join('\n');
    assert.match(f, /neu\.html: assets\/app\.js ohne passende Version/);
    assert.match(f, /neu\.html: assets\/style\.css ohne passende Version/);
  } finally { rmSync(out, { recursive: true, force: true }); }
});

test('app.js erkennt den KaTeX-Link mit Version und gibt die eigene Version an den nachgeladenen weiter (Fehler in 1.6.4)', () => {
  const app = readFileSync(new URL('../web/app.js', import.meta.url), 'utf8');
  assert.match(app, /querySelector\('link\[href\*="katex\/katex\.min\.css"\]'\)/);   // $= fand den Link mit ?v= nicht mehr: doppelt geladen
  assert.match(app, /url\.search = new URL\(import\.meta\.url\)\.search;/);
});
