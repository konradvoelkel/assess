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

test('die Seite bleibt eine versteckte Vorschau: noindex, nicht verlinkt, nicht in der Sitemap', () => {
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(build, /\['review', 'inselkarte'\]/);
  assert.doesNotMatch(build, /sitemap\.push\(`\$\{name\}\/inselkarte\//);
});

test('Wahrzeichen bleiben geheim, bis sie sich zeigen: Name und Motiv nur im sichtbaren Zweig', () => {
  const zweig = js.match(/const wz = ws\.sichtbar\n\s*\?(.*)\n\s*:(.*);\n/);
  assert.ok(zweig, 'Tafel ohne Unterscheidung sichtbar/verborgen');
  assert.match(zweig[1], /wahrzeichen\.motiv/);
  assert.doesNotMatch(zweig[2], /wahrzeichen\.(motiv|name)/);
  assert.doesNotMatch(lies('web/insel.css'), /content:\s*attr/);
});

test('Bewegung entfällt bei prefers-reduced-motion und in der schlichten Ansicht', () => {
  assert.match(js, /prefers-reduced-motion: reduce/);
  assert.match(js, /if \(!ruhig && !schlicht\) laeuft = fahrzeuge/);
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
