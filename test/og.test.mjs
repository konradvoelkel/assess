// Open Graph: Tags, Prüfung des Baums und die Vorschaubilder (tools/og.mjs, tools/vorschaubild.mjs).
// Die Prüfung läuft im Bau über den echten Baum; hier läuft sie über kleine Bäume, an denen sie scheitern
// muss, damit sie nicht grün ist, weil sie nichts prüft.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ogHead, readTags, pngSize, pruefeOg, pruefeJsonLd, PFLICHT } from '../tools/og.mjs';
import { oklchHex, eingaben, cards } from '../tools/vorschaubild.mjs';

const root = join(import.meta.dirname, '..');
const ORIGIN = 'https://assess.example';
const PNG = readFileSync(join(root, 'web', 'og', 'site.de.png'));

const bild = { url: `${ORIGIN}/assets/og/site.de.png`, width: 1200, height: 630, alt: 'Logo "mit" <Zeichen> & mehr' };
function seite(path, extra = {}) {
  const head = ogHead({ url: `${ORIGIN}/${path}`, title: 'Titel', description: 'Text', image: bild, siteName: 'assess', locale: 'de_DE', ...extra });
  return `<!doctype html><html><head><meta name="description" content="Text">\n${head}</head><body></body></html>`;
}
function baum(seiten) {
  const out = mkdtempSync(join(tmpdir(), 'og-test-'));
  mkdirSync(join(out, 'assets', 'og'), { recursive: true });
  writeFileSync(join(out, 'assets', 'og', 'site.de.png'), PNG);
  for (const [rel, html] of Object.entries(seiten)) { mkdirSync(join(out, rel, '..'), { recursive: true }); writeFileSync(join(out, rel), html); }
  return out;
}
function pruefe(seiten, opts) {
  const out = baum(seiten);
  try { return pruefeOg(out, ORIGIN, opts); } finally { rmSync(out, { recursive: true, force: true }); }
}

test('ogHead maskiert, readTags liest dasselbe zurück', () => {
  const tags = readTags(seite(''));
  for (const k of PFLICHT) assert.equal(tags[k]?.length, 1, k);
  assert.equal(tags['og:image:alt'][0], bild.alt);
  assert.equal(tags.canonical[0], `${ORIGIN}/`);
});

test('ein richtiger Baum besteht', () => {
  const r = pruefe({ 'index.html': seite(''), 'a/index.html': seite('a/') }, { mindestens: 2 });
  assert.deepEqual(r.errors, []);
  assert.equal(r.pages, 2);
});

test('fremde Adresse, falsche Seite, fehlende Datei, falsche Größe und fehlende Tags fallen auf', () => {
  const fremd = seite('').replace(`content="${ORIGIN}/"`, 'content="https://anderswo.example/"');
  assert.match(pruefe({ 'index.html': fremd }).errors.join('\n'), /og:url .* liegt nicht unter/);
  assert.match(pruefe({ 'index.html': seite('a/') , 'a/index.html': seite('a/') }).errors.join('\n'), /index.html: og:url .* ist nicht diese Seite/);
  const ohneBild = seite('').replaceAll('site.de.png', 'fehlt.png');
  assert.match(pruefe({ 'index.html': ohneBild }).errors.join('\n'), /og:image .* zeigt auf keine Datei/);
  const gross = seite('').replace('content="630"', 'content="600"');
  assert.match(pruefe({ 'index.html': gross }).errors.join('\n'), /Bild ist 1200×630, der Kopf sagt/);
  const ohneAlt = seite('').replace(/<meta property="og:image:alt"[^>]*>/, '');
  assert.match(pruefe({ 'index.html': ohneAlt }).errors.join('\n'), /og:image:alt fehlt/);
  const doppelt = seite('').replace('</head>', '<meta property="og:title" content="noch einer"></head>');
  assert.match(pruefe({ 'index.html': doppelt }).errors.join('\n'), /og:title 2-mal/);
  const andererText = seite('').replace('<meta name="description" content="Text">', '<meta name="description" content="Anders">');
  assert.match(pruefe({ 'index.html': andererText }).errors.join('\n'), /weicht von description ab/);
});

test('verschwundene Tags fallen über die Mindestzahl auf, ausgenommene Seiten zählen nicht', () => {
  const r = pruefe({ 'index.html': seite(''), 'eidl/review/index.html': '<html><head></head></html>' }, { ohne: ['eidl/review'], mindestens: 3 });
  assert.match(r.errors.join('\n'), /nur 1 Seiten mit Karte geprüft, gebaut wurden 3/);
  assert.equal(r.errors.length, 1);
});

test('pngSize liest das IHDR und lehnt anderes ab', () => {
  assert.deepEqual(pngSize(PNG), { width: 1200, height: 630 });
  assert.throws(() => pngSize(Buffer.from('<svg/>')), /kein PNG/);
});

test('oklch wird zu den Farben des Ledgers (eidl-skript, 295°)', () => {
  assert.equal(oklchHex(0.52, 0.12, 295), '#6f59a6');
  assert.equal(oklchHex(0.95, 0.03, 295), '#efebff');
});

test('jedes Vorschaubild liegt vor, 1200×630, und ist nach dem aktuellen Text gezeichnet', () => {
  const vorhanden = readdirSync(join(root, 'web', 'og')).filter((f) => f.endsWith('.png')).sort();
  assert.deepEqual(vorhanden, cards().map((c) => c.file).sort(), 'Bild fehlt oder ist übrig: node tools/vorschaubild.mjs');
  for (const f of vorhanden) assert.deepEqual(pngSize(readFileSync(join(root, 'web', 'og', f))), { width: 1200, height: 630 }, f);
  const gezeichnet = JSON.parse(readFileSync(join(root, 'web', 'og', 'karten.json'), 'utf8'));
  assert.deepEqual(gezeichnet, eingaben(), 'Text, Ton oder Logo geändert, Bild nicht: node tools/vorschaubild.mjs');
});

test('jede Textseite hat eine Beschreibung', () => {
  for (const f of readdirSync(join(root, 'texte')).filter((f) => f.endsWith('.md'))) {
    assert.match(readFileSync(join(root, 'texte', f), 'utf8'), /^---\nbeschreibung: .{50,}\n---\n/, f);
  }
});

test('JSON-LD: kaputtes JSON, fehlender Kontext und tote eigene URLs fallen auf', () => {
  const ld = (o) => `<script type="application/ld+json">${typeof o === 'string' ? o : JSON.stringify(o)}</script>`;
  const out = baum({
    'index.html': ld({ '@context': 'https://schema.org', '@graph': [{ url: `${ORIGIN}/`, '@id': `${ORIGIN}/#quiz`, isBasedOn: 'https://anderswo.example/x/' }] }),
    'a/index.html': ld('{kaputt'),
    'b/index.html': ld({ url: `${ORIGIN}/fehlt/` }),
  });
  try {
    const r = pruefeJsonLd(out, ORIGIN, { mindestens: 4 });
    const e = r.errors.join('\n');
    assert.match(e, /a\/index.html: JSON-LD kaputt/);
    assert.match(e, /b\/index.html: @context fehlt/);
    assert.match(e, /b\/index.html: .*\/fehlt\/ zeigt auf keine Seite/);
    assert.match(e, /nur 3 JSON-LD-Blöcke/);
    assert.doesNotMatch(e, /^index.html/m);
  } finally { rmSync(out, { recursive: true, force: true }); }
});

// Länge von Titel und Beschreibung (1.6.4): die Suche zeigt etwa 60 und 155 Zeichen
test('pruefeMeta: zu langer Titel und zu lange Beschreibung fallen auf, versteckte Seiten nicht', async () => {
  const { pruefeMeta } = await import('../tools/og.mjs');
  const seite = (titel, beschreibung) => `<!doctype html><html><head><title>${titel}</title><meta name="description" content="${beschreibung}"></head><body></body></html>`;
  const out = baum({
    'ok/index.html': seite('Kurzer Titel', 'Kurze Beschreibung.'),
    'lang/index.html': seite('T'.repeat(63), 'B'.repeat(161)),
    'review/index.html': seite('T'.repeat(90), 'B'.repeat(200)),
  });
  try {
    const { errors, n } = pruefeMeta(out, { ohne: ['review'] });
    assert.equal(n, 2);
    assert.equal(errors.length, 2);
    assert.match(errors.join('\n'), /lang\/index\.html: Titel hat 63 Zeichen/);
    assert.match(errors.join('\n'), /lang\/index\.html: Beschreibung hat 161 Zeichen/);
  } finally { rmSync(out, { recursive: true, force: true }); }
});
