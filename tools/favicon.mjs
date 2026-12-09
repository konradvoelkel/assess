// Zeichnet aus web/favicon.svg die Symbole, die Crawler und Geräte ohne SVG-Unterstützung suchen:
//   web/favicon.ico            16, 32 und 48 px (PNG-Daten im ICO-Container), liegt im Baum unter /favicon.ico
//   web/apple-touch-icon.png   180 px, deckend (iOS füllt Transparenz schwarz), liegt unter /apple-touch-icon.png
//
//   node tools/favicon.mjs          schreibt beide Dateien (braucht inkscape)
//   node tools/favicon.mjs --check  zeichnet neu und vergleicht byteweise mit den eingecheckten
//
// Die Dateien sind eingecheckt, damit der Bau kein inkscape braucht (wie die Vorschaubilder, tools/vorschaubild.mjs).
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';

const root = join(import.meta.dirname, '..');
const SVG = join(root, 'web', 'favicon.svg'), GROESSEN = [16, 32, 48], APPLE = 180, GRUND = '#5b3f96';

const png = (svg, px, ziel, deckend = false) => execFileSync('inkscape', [svg, '--export-type=png', `--export-filename=${ziel}`, `--export-width=${px}`, `--export-height=${px}`,
  ...(deckend ? [`--export-background=${GRUND}`, '--export-background-opacity=1'] : [])], { stdio: ['ignore', 'pipe', 'pipe'] });

/** ICO mit PNG-Bildern (seit Windows Vista und in allen Browsern gültig): Kopf, je Bild ein 16-Byte-Eintrag, dann die PNG-Daten. */
export function ico(bilder) {
  const kopf = Buffer.alloc(6 + 16 * bilder.length);
  kopf.writeUInt16LE(1, 2); kopf.writeUInt16LE(bilder.length, 4);
  let offset = kopf.length;
  bilder.forEach(({ px, daten }, i) => {
    const e = 6 + 16 * i;
    kopf[e] = px >= 256 ? 0 : px; kopf[e + 1] = px >= 256 ? 0 : px;   // Breite, Höhe
    kopf.writeUInt16LE(1, e + 4); kopf.writeUInt16LE(32, e + 6);       // Ebenen, Bit je Pixel
    kopf.writeUInt32LE(daten.length, e + 8); kopf.writeUInt32LE(offset, e + 12);
    offset += daten.length;
  });
  return Buffer.concat([kopf, ...bilder.map((b) => b.daten)]);
}

export function zeichne() {
  const tmp = mkdtempSync(join(tmpdir(), 'favicon-'));
  try {
    const bilder = GROESSEN.map((px) => { const f = join(tmp, `${px}.png`); png(SVG, px, f); return { px, daten: readFileSync(f) }; });
    const apple = join(tmp, 'apple.png'); png(SVG, APPLE, apple, true);
    return { ico: ico(bilder), apple: readFileSync(apple) };
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const neu = zeichne(), ziele = { 'favicon.ico': neu.ico, 'apple-touch-icon.png': neu.apple };
  if (process.argv.includes('--check')) {
    let veraltet = 0;
    for (const [name, daten] of Object.entries(ziele)) { const f = join(root, 'web', name); if (!existsSync(f) || !readFileSync(f).equals(daten)) { console.error(`favicon: ${name} veraltet`); veraltet++; } }
    if (veraltet) { console.error('favicon: neu zeichnen mit node tools/favicon.mjs'); process.exit(1); }
    console.log('favicon: alle Dateien aktuell');
  } else for (const [name, daten] of Object.entries(ziele)) { writeFileSync(join(root, 'web', name), daten); console.log(`favicon: web/${name} (${daten.length} Bytes)`); }
}
