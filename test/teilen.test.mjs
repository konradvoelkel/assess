// Teilen auf der Inselkarte (web/teilen.js, Einbindung in web/insel.js). Geprüft wird, was sich ohne Browser sichern
// lässt: nichts im Browser-Speicher und nichts im Netz, der Link trägt nichts, der Stand steht nur nach dem Haken im
// Text, keine Geheimnisse im Bild, die Datenschutzerklärung nennt das Teilen. Das Bild und Web Share prüft die Sichtprüfung.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { teilenLink, prozent, dateiName, FORMATE, BREITE } from '../web/teilen.js';
import { STRINGS } from '../web/i18n.js';

const lies = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const teilen = lies('web/teilen.js'), insel = lies('web/insel.js'), ds = lies('texte/datenschutz.md');

test('der Link trägt weder Anker noch Suchteil noch Kennung', () => {
  assert.equal(teilenLink({ origin: 'https://assess.konradvoelkel.com', pathname: '/eidl/karte/', hash: '#abc', search: '?x=1' }), 'https://assess.konradvoelkel.com/eidl/karte/');
});

test('Formate: Beitrag 4:5, Story 9:16, Link und Zahl bleiben im Bild', () => {
  assert.equal(BREITE / FORMATE.feed.h, 4 / 5);
  assert.equal(BREITE / FORMATE.story.h, 9 / 16);
  for (const F of Object.values(FORMATE)) assert.ok(F.link + F.linkH < F.h && F.feld.y + F.feld.h < F.zahl - 100);
  assert.equal(dateiName('eidl', 'story'), 'inselwelt-eidl-story.png');
});

test('Prozent gerundet und begrenzt, Dateiname nur aus a–z, 0–9 und Bindestrich', () => {
  assert.deepEqual([0, 0.504, 0.505, 1, 1.4, -1].map(prozent), [0, 50, 51, 100, 100, 0]);
  assert.equal(dateiName('eidl'), 'inselwelt-eidl.png');
  assert.equal(dateiName('../Ä b'), 'inselwelt-b.png');
});

test('teilen.js: kein Speicher, kein Netz, keine Adresse im Code', () => {
  for (const verboten of [/localStorage/, /sessionStorage/, /indexedDB/, /document\.cookie/, /\bfetch\(/, /XMLHttpRequest/, /sendBeacon/, /https?:\/\//, /new Image\(/]) assert.doesNotMatch(teilen, verboten);
  for (const verboten of [/sendBeacon/, /XMLHttpRequest/]) assert.doesNotMatch(insel, verboten);
});

test('der Stand kommt nur nach dem Haken in Text und Bild, der Haken beginnt aus und sperrt ohne gemerkten Stand', () => {
  assert.match(insel, /const mit = teilenHaken\.checked && log\.length > 0/);
  assert.match(insel, /teilenHaken\.checked = false; teilenHaken\.disabled = !log\.length/);
  assert.match(insel, /teilenDatei = \(\) => \(teilenHaken\.checked && log\.length/);
  assert.doesNotMatch(lies('web/insel.html'), /teilen-mit-stand"[^>]*checked/);
  // der allgemeine Text nennt keinen Stand
  assert.doesNotMatch(STRINGS.de.inselTeilenAllgemein, /\{p\}/);
  assert.match(STRINGS.de.inselTeilenMitStand, /\{p\}/);
});

test('das Bild der Karte lässt Wunder und Schatzinsel aus, nimmt keine Auswahl mit und stellt die Kamera zurück', () => {
  const f = insel.match(/function kartenFoto\(b, h\) \{[\s\S]*?\n\}\n/)[0];
  assert.match(f, /SZENE\.filter\(\(it\) => it\.art !== 'wunder' && it\.art !== 'schatz'\)/);
  assert.match(f, /gewaehlt = null; schwebe = null/);
  assert.match(f, /finally \{[\s\S]*SZENE \} = alt/);
  assert.doesNotMatch(teilen, /wunder|schatz/i);
});

test('der Link steht im Bild, nicht nur im Text (Instagram und Facebook nehmen keinen Text mit)', () => {
  assert.match(insel, /link: teilenLink\(location\)/);
  assert.match(teilen, /c\.fillText\(texte\.link/);
});

test('die Datenschutzerklärung nennt das Teilen', () => {
  assert.match(ds, /## Teilen/);
  assert.match(ds, /Meinen Stand mitteilen/);
  assert.match(ds, /nicht hochgeladen/);
});
