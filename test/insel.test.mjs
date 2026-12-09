// Inselkarte im Browser, Phasen 3 bis 5 (DEVELOPMENT_PLAN §3.4): web/insel.js, web/insel.html, web/karte-geo.js.
// Geprüft wird ohne Browser, was sich statisch sichern lässt: Datenschutz (kein Speicher, nur eigene Dateien), Texte aus
// i18n, Schwellen der Wahrzeichen, Geometrie gleich im Bau und im Browser, die Seite bleibt eine versteckte Vorschau.
// Das Bild selbst prüft die Sichtprüfung im Browser-Panel (STATUS.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRINGS } from '../web/i18n.js';
import { wahrzeichenSchwellen, blob as blobWeb } from '../web/karte-geo.js';
import { blob as blobLayout } from '../tools/karte-layout.mjs';

const lies = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const js = lies('web/insel.js'), html = lies('web/insel.html'), build = lies('tools/build.mjs');

test('kein Browser-Speicher, kein Cookie; Fortschritt nur lesend über fortschritt.js', () => {
  for (const verboten of [/localStorage/, /sessionStorage/, /indexedDB/, /document\.cookie/, /\.record\(/, /\.enable\(/]) assert.doesNotMatch(js, verboten);
  assert.match(js, /import \{ Fortschritt, today \} from '\.\/fortschritt\.js'/);
});

test('nur eigene Dateien: alle fetch-Ziele relativ', () => {
  const ziele = [...js.matchAll(/fetch\(([`'"])([^`'"]+)\1/g)].map((m) => m[2]);
  assert.equal(ziele.length, 3);
  for (const z of ziele) assert.match(z, /^\.\.\//, z);
  assert.doesNotMatch(js, /https?:\/\//);
});

test('jeder Text der Seite kommt aus i18n.js, in jeder Sprache', () => {
  const liste = [...build.match(/const INSEL_TEXTE = \[([\s\S]*?)\];/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
  const benutzt = new Set([...js.matchAll(/\bT\.(\w+)/g), ...js.matchAll(/\btx\('(\w+)'/g)].map((m) => m[1]));
  for (const k of benutzt) assert.ok(liste.includes(k), `${k} fehlt in INSEL_TEXTE (tools/build.mjs)`);
  for (const [lang, s] of Object.entries(STRINGS)) for (const k of liste) assert.ok(s[k], `${lang}.${k}`);
  for (const [, k] of html.matchAll(/\{\{(\w+)\}\}/g)) assert.ok(build.includes(`${k}:`) || ['robots', 'staging', 'footer', 'lang'].includes(k), `{{${k}}} wird im Bau nicht gesetzt`);
});

test('Schwellen der Wahrzeichen: 4 und 14, gedeckelt durch die Fragenzahl', () => {
  assert.deepEqual(wahrzeichenSchwellen(30), [4, 14]);
  assert.deepEqual(wahrzeichenSchwellen(14), [4, 14]);
  assert.deepEqual(wahrzeichenSchwellen(8), [4, 8]);
  assert.deepEqual(wahrzeichenSchwellen(4), [2, 4]);
});

test('Bau und Browser rechnen dieselben Inselumrisse', () => {
  assert.equal(blobWeb, blobLayout);
});

test('Inselwelt ist die Karte der Inhalte unter karte/, die Vektorkarte liegt unter karte/simpel/ (seit 1.5.0)', () => {
  assert.match(build, /write\(join\(out, name, 'karte', 'index\.html'\), fill\(tpl\('insel\.html'\)/);
  assert.match(build, /write\(join\(out, name, 'karte', 'simpel', 'index\.html'\), fill\(tpl\('karte\.html'\)/);
  assert.match(build, /sitemap\.push\(`\$\{name\}\/karte\/`\)/);
  assert.match(build, /sitemap\.push\(`\$\{name\}\/karte\/simpel\/`\)/);
  assert.doesNotMatch(build, /inselkarte/);
  // indexierbar wie die anderen Seiten: robots nur in der Vorschau des Baus, Open Graph wie die Vektorkarte
  assert.match(html, /\{\{robots\}\}/); assert.match(html, /\{\{og\}\}/);
  // die Vektorkarte liegt eine Ebene tiefer: alle eigenen Pfade mit drei ../, der Chat zwei Ebenen hoch
  const karte = lies('web/karte.html');
  assert.doesNotMatch(karte, /"\.\.\/\.\.\/assets\//);
  assert.match(karte, /<a href="\.\.\/\.\.\/">\{\{toChat\}\}<\/a>/);
});

test('Wahrzeichen bleiben geheim, bis sie sich zeigen: Name und Motiv nur im sichtbaren Zweig', () => {
  const zweig = js.match(/const wz = ws\.sichtbar\n\s*\?(.*)\n\s*:(.*);\n/);
  assert.ok(zweig, 'Tafel ohne Unterscheidung sichtbar/verborgen');
  assert.match(zweig[1], /wahrzeichen\.motiv/);
  assert.doesNotMatch(zweig[2], /wahrzeichen\.(motiv|name)/);
  assert.doesNotMatch(lies('web/insel.css'), /content:\s*attr/);
});

test('Bewegung entfällt bei prefers-reduced-motion und in der Ansicht „Schön“', () => {
  assert.match(js, /prefers-reduced-motion: reduce/);
  assert.match(js, /if \(!ruhig && !schoen\) laeuft = fahrzeuge/);
});

test('Ansicht in drei Stufen auf beiden Seiten: Simpel ist die Vektorkarte, Schön und Schnucklig die Inselwelt', () => {
  const gruppe = html.match(/<div class="karte-ansicht" id="ansicht" role="group" aria-label="\{\{ansicht\}\}">(.*)<\/div>/);
  assert.ok(gruppe);
  assert.match(gruppe[1], /^<a href="simpel\/" id="ansicht-simpel">\{\{simpel\}\}<\/a>/);
  assert.match(gruppe[1], /data-ansicht="schoen" aria-pressed="false">\{\{schoen\}\}/);
  assert.match(gruppe[1], /data-ansicht="schnucklig" aria-pressed="true">\{\{schnucklig\}\}/);
  const simpel = lies('web/karte.html').match(/<div class="karte-ansicht" id="ansicht" role="group" aria-label="\{\{ansicht\}\}">(.*)<\/div>/);
  assert.ok(simpel);
  assert.match(simpel[1], /^<a href="\.\/" aria-current="page">\{\{simpel\}\}<\/a><a href="\.\.\/\?ansicht=schoen" data-anker>\{\{schoen\}\}<\/a><a href="\.\.\/" data-anker>\{\{schnucklig\}\}<\/a>$/);
  // Schön per Adresse, damit der Weg von Simpel zurück in derselben Stufe ankommt; das Konzept geht im Anker mit
  assert.match(js, /new URLSearchParams\(location\.search\)\.get\('ansicht'\) === 'schoen'/);
  assert.match(lies('web/karte.js'), /#ansicht a\[data-anker\]'\)\) a\.addEventListener\('click', \(\) => \{ a\.hash = location\.hash; \}\)/);
});

test('Touch: pointerleave nach dem Antippen vergisst das erste Antippen nicht (Fehler in 1.4.0)', () => {
  const leave = js.match(/addEventListener\('pointerleave', ([^\n]*)\);/);
  assert.ok(leave);
  assert.match(leave[1], /pointerType === 'mouse'/);
});

test('Touch: kein Sprung nach Zoomen mit zwei Fingern, kein Zoom beim doppelten Antippen (Fehler in 1.4.1)', () => {
  // der verbliebene Finger zieht von seiner jetzigen Lage aus weiter, nicht von der vor dem Zoomen
  const los = js.match(/const los = \(e\) => \{([\s\S]*?)\n\};/);
  assert.ok(los);
  assert.match(los[1], /if \(pinch\) \{ pinch = null; if \(zeiger\.size === 1\) \{[^}]*start = \{ x: p\[0\], y: p\[1\], ox, oy, bewegt: true/);
  assert.match(js, /addEventListener\('dblclick', \(e\) => \{ if \(letzterTyp !== 'mouse'\) return;/);
  // jede Eingabe hält einen laufenden Flug an
  assert.match(js, /addEventListener\('pointerdown', \(e\) => \{\n\s*flug = null;/);
  assert.match(js, /function zoomUm\(f, x, y\) \{ flug = null;/);
});

test('Hilfe: Dialog mit allen Abschnitten in jeder Sprache', () => {
  const teile = [...build.match(/const HILFE_TEILE = \[([^\]]*)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
  assert.ok(teile.length >= 6);
  for (const [lang, s] of Object.entries(STRINGS)) for (const k of [...teile.flatMap((x) => [`inselHilfe${x}`, `inselHilfe${x}Kopf`]), 'inselHilfe', 'inselHilfeTitel']) assert.ok(s[k], `${lang}.${k}`);
  assert.match(html, /<dialog class="insel-hilfe" id="hilfe" aria-labelledby="hilfe-titel">/);
  assert.match(js, /hilfeEl\.showModal\(\)/);
});

test('Chat: die Auswertung zeigt den Weg zur Karte, je nachdem ob der Fortschritt gemerkt wird (1.5.1)', () => {
  const app = lies('web/app.js'), kurs = lies('web/course.html');
  const tipp = app.match(/function kartenTipp\(\) \{([\s\S]*?)\n\}/);
  assert.ok(tipp);
  assert.match(tipp[1], /fortschritt\.saving/);
  assert.match(tipp[1], /a\.href = `\$\{base\}karte\/`;/);
  assert.match(tipp[1], /a\.target = '_blank';/);   // der Verlauf im Chat bleibt stehen
  assert.match(app, /\n  box\.append\(kartenTipp\(\)\);\n/);
  for (const [lang, s] of Object.entries(STRINGS)) for (const k of ['mapKurz', 'mapTippGemerkt', 'mapTippOhne', 'mapTippLink', 'mapTippLinkOhne']) assert.ok(s[k], `${lang}.${k}`);
  // im Kopf steht neben dem Symbol das Wort, für Screenreader zählt das aria-label
  assert.match(kurs, /<a class="karte-icon" href="\{\{base\}\}karte\/" title="\{\{mapTitle\}\}" aria-label="\{\{mapTitle\}\}">.*<span class="wort" aria-hidden="true">\{\{mapKurz\}\}<\/span><\/a>/);
});

test('die Liste aller Kapitel und Konzepte steht fest im HTML, nicht erst nach dem Skript (1.5.3)', () => {
  // Die Welt ist ein Canvas: ohne die Liste stand in /<kurs>/karte/ kein Konzept als Text (Suchmaschinen, ohne JS)
  assert.match(html, /<div id="liste-inhalt">\{\{listeInhalt\}\}<\/div>/);
  assert.match(build, /listeInhalt: inselListe\(d, course, lang\)/);
  const liste = js.match(/function baueListe\(\) \{([\s\S]*?)\n\}/);
  assert.ok(liste);
  assert.doesNotMatch(liste[1], /innerHTML/);   // nur Stand und Klicks, kein Neubau
  assert.match(build, /noScript: `\$\{esc\(t\(lang, 'inselNoScript'\)\)\} <a href="simpel\/">/);
});

test('Vorschaubild der Karte: ganz ausgemalt, aber ohne Wunder und Schatzinsel (die bleiben geheim)', async () => {
  const { loadCourse, validate } = await import('../tools/course.mjs');
  const { inselSzene } = await import('../tools/insel-vorschau.mjs');
  const loaded = loadCourse(new URL('../courses/eidl', import.meta.url).pathname), res = validate(loaded);
  const sz = inselSzene({ loaded, res, lang: 'de', ziel: ['neuron-netz', 'training'], breite: 1200, hoehe: 630, bereich: [440, 10, 1190, 600] });
  assert.doesNotMatch(sz.svg + sz.defs, /k-wunder|k-bauplatz|-skizze/);
  assert.match(sz.svg, /#FFE27A/);   // Fenster hell
  assert.match(lies('tools/build.mjs'), /ogKarte\(`\$\{name\}-karte\.\$\{lang\}\.png`/);
});

test('Strukturdaten (1.6.4): Seitenknoten mit Brotkrumen für Über, Impressum, Datenschutz und beide Karten; Autor mit Profilen', () => {
  const build = lies('tools/build.mjs');
  assert.match(build, /const seitenLd = \(\{ url, name, description, typ = 'WebPage', krumen, about \}\) =>/);
  assert.match(build, /typ: page === 'ueber' \? 'AboutPage' : 'WebPage'/);
  assert.equal((build.match(/jsonld: jsonld\(seitenLd\(/g) ?? []).length, 3);   // Textseiten, Karte, Simpel-Karte
  assert.match(build, /sameAs: site\.SITE_AUTOR_SAMEAS\.split/);
  assert.match(lies('site/site.env'), /^SITE_AUTOR_SAMEAS=.*orcid\.org.*wikidata\.org/m);
  for (const f of ['web/page.html', 'web/insel.html', 'web/karte.html']) assert.match(lies(f), /\{\{jsonld\}\}/, f);
});
