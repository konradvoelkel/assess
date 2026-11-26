// Werke ohne HTML-Fassung (MafIn): Gliederung aus dem PDF-Text, semantische Fundstellen, Prüfung im Check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { gliederung, finde, abschnittsText, eben, enthaelt } from '../tools/werkstellen.mjs';
import { loadCourse, validate, werkVon, fundstelle } from '../tools/course.mjs';

// Ein Mini-PDF als pdftotext-Ausgabe: Inhaltsverzeichnis (römisch), dann Seiten mit gedruckter Nummer.
const pdf = [
  'Titel\n\ni',
  'Inhaltsverzeichnis\n1 Grundlagen        1\n  1.1   Mengen . . . . . . 1\n  1.2   Abbildungen . . . . 2\n2 Lineare Algebra    3\n  2.1   Abbildungen . . . . 3\n\nii',
  'Kapitel 1\nGrundlagen\n1.1 Mengen\nDie Potenz-\nmenge von X ist ...\n1',
  '1.2 Abbildungen\nDas Urbild von Y0 ist ...\n2',
  'Kapitel 2\n2.1 Abbildungen\nlineare Abbildungen ...\n3',
].join('\f');

test('Gliederung aus dem Inhaltsverzeichnis, mit Pfad und Seitenzuordnung', () => {
  const g = gliederung(pdf);
  assert.deepEqual(g.abschnitte.map((a) => `${a.nr} ${a.titel} ${a.seite}`), ['1 Grundlagen 1', '1.1 Mengen 1', '1.2 Abbildungen 2', '2 Lineare Algebra 3', '2.1 Abbildungen 3']);
  assert.deepEqual(g.abschnitte[2].pfad, ['Grundlagen', 'Abbildungen']);
  assert.equal(g.index.get(2), 3);
});

test('Abschnitt per Titel, mehrdeutig ohne Pfad, eindeutig mit „Eltern › Titel“', () => {
  const g = gliederung(pdf);
  assert.equal(finde(g.abschnitte, 'Mengen').nr, '1.1');
  assert.deepEqual(finde(g.abschnitte, 'Abbildungen'), { mehrdeutig: ['1.2', '2.1'] });
  assert.equal(finde(g.abschnitte, 'Lineare Algebra › Abbildungen').nr, '2.1');
  assert.equal(finde(g.abschnitte, 'Gibt es nicht'), null);
});

test('Stichwort im Abschnittstext, über Silbentrennung hinweg', () => {
  const g = gliederung(pdf);
  assert.ok(eben(abschnittsText(g, finde(g.abschnitte, 'Mengen'))).includes(eben('Potenzmenge')));
  // Ein Abschnitt reicht bis zur Startseite des nächsten (Seiten können geteilt sein), nicht weiter.
  assert.ok(!eben(abschnittsText(g, finde(g.abschnitte, 'Lineare Algebra › Abbildungen'))).includes('potenzmenge'));
});

test('EiDL: MafIn-Kapitel ohne Link, jede Fundstelle aufgelöst, Text mit Nummer und Stichwort', () => {
  const loaded = loadCourse(join('courses', 'eidl'));
  assert.equal(werkVon(loaded.course, 'mafin/mathe-grundlagen'), 'mafin');
  assert.equal(werkVon(loaded.course, 'ds/numpy'), null);
  assert.equal(werkVon(loaded.course, 'backpropagation'), null);
  const text = fundstelle(loaded.course, loaded.werke, 'mafin', { abschnitt: 'Quantoren', stichwort: 'Reihenfolge der Quantoren' }, 'de',
    (v) => `${v.werk}|${v.nr}|${v.titel}|${v.stichwort}`);
  assert.equal(text, 'Mathematik für Informatik|2.1|Quantoren|Reihenfolge der Quantoren');
  assert.deepEqual(validate(loaded, { strict: true }).errors, []);
});

test('Check: quelle nur in Werk-Kapiteln, dort Pflicht am Konzept und aufgelöst', () => {
  const loaded = loadCourse(join('courses', 'eidl'));
  const kopie = structuredClone(loaded);
  const mafin = kopie.docs.find((d) => d.doc.chapter === 'mafin/mathe-grundlagen').doc;
  delete mafin.concepts[0].quelle;
  mafin.questions[0].quelle = { abschnitt: 'Mengen', stichwort: 'gibt es nicht' };
  kopie.docs.find((d) => d.doc.chapter === 'backpropagation').doc.concepts[0].quelle = { abschnitt: 'Mengen' };
  const fehler = validate(kopie).errors.join('\n');
  assert.match(fehler, /quelle fehlt/);
  assert.match(fehler, /nicht aufgelöst/);
  assert.match(fehler, /quelle gibt es nur in Kapiteln aus einem Werk/);
});

test('Check: Mengenklammern machen Optionen verschieden', () => {
  const loaded = loadCourse(join('courses', 'eidl'));
  const kopie = structuredClone(loaded);
  const q = kopie.docs.find((d) => d.doc.chapter === 'mafin/mathe-grundlagen').doc.questions.find((x) => x.id === 'definitionen-einsetzen-4');
  assert.ok(!validate(kopie).errors.some((e) => e.includes('zwei Optionen gleich')));
  q.de.options[3] = q.de.options[0];
  assert.ok(validate(kopie).errors.some((e) => e.includes('definitionen-einsetzen-4') && e.includes('zwei Optionen gleich')));
});

test('Stichwort als ganzes Wort, ohne die eigene Überschrift', () => {
  assert.ok(enthaelt('Die Differenz zweier Mengen', 'Differenz'));
  assert.ok(!enthaelt('Differenzieren lernen wir später', 'Differenz'));
  assert.ok(enthaelt('somit muss auch nichts\nüberprüft werden.', 'nichts überprüft werden'));
  const g = gliederung(pdf);
  const text = abschnittsText(g, finde(g.abschnitte, 'Grundlagen › Abbildungen'));
  assert.ok(!enthaelt(text, 'Abbildungen') && enthaelt(text, 'Urbild'));
});
