// Quellen außerhalb der eigenen Skripte (`werke` in course.yml): Wikipedia (Artikel und Abschnitt, nur verlinkt) und
// Werke als PDF (Gliederung aus dem PDF-Text, semantische Fundstellen, Prüfung im Check). Der Kurs hat derzeit nur das
// Werk Wikipedia; PDF-Werke prüft ein Prüfling, den `mitPdfWerk` aus dem Kurs baut.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { gliederung, finde, abschnittsText, eben, enthaelt } from '../tools/werkstellen.mjs';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { loadCourse, validate, werkVon, fundstelle, istWiki, wikiUrl } from '../tools/course.mjs';
import { nenntIrgendwo } from '../tools/links.mjs';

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

// Ein Kurs mit einem PDF-Werk statt Wikipedia: das Kapitel mathe-grundlagen gehört dann dem Werk `pdfwerk`, jede
// Fundstelle ist „Mengen“ / „Potenzmenge“, aufgelöst in Abschnitt 1.1 auf PDF-Seite 3.
function mitPdfWerk() {
  const k = structuredClone(loadCourse(join('courses', 'eidl')));
  delete k.course.werke.wikipedia.kapitel['mathe-grundlagen'];
  k.course.werke.pdfwerk = { sichtbar: 'versteckt', autoren: 'Erika Muster', de: { titel: 'Ein Werk' }, kapitel: { 'mathe-grundlagen': { de: 'Mathematische Grundlagen' } } };
  const doc = k.docs.find((d) => d.doc.chapter === 'mathe-grundlagen').doc;
  for (const x of [...doc.concepts, ...doc.questions]) if (x.quelle) x.quelle = { abschnitt: 'Mengen', stichwort: 'Potenzmenge' };
  for (const q of doc.questions) delete q.quelle;
  k.werke.pdfwerk = { stellen: { 'Mengen|Potenzmenge': { nr: '1.1', titel: 'Mengen', seite: 1, pdfseite: 3 } } };
  return k;
}

test('EiDL: Wikipedia-Kapitel, Fundstelle als Artikel und Abschnitt, Link aus Artikel und Abschnitt gebaut', () => {
  const loaded = loadCourse(join('courses', 'eidl'));
  assert.equal(werkVon(loaded.course, 'mathe-grundlagen'), 'wikipedia');
  assert.ok(istWiki(loaded.course, 'wikipedia'));
  assert.equal(werkVon(loaded.course, 'ds/numpy'), null);
  assert.equal(werkVon(loaded.course, 'backpropagation'), null);
  assert.equal(wikiUrl(loaded.course, 'wikipedia', { artikel: 'Urbild (Mathematik)', abschnitt: 'Definition' }), 'https://de.wikipedia.org/wiki/Urbild_(Mathematik)#Definition');
  assert.equal(wikiUrl(loaded.course, 'wikipedia', { artikel: 'Basiswechsel (Vektorraum)', abschnitt: 'Basiswechsel bei Abbildungsmatrizen' }), 'https://de.wikipedia.org/wiki/Basiswechsel_(Vektorraum)#Basiswechsel_bei_Abbildungsmatrizen');
  assert.equal(wikiUrl(loaded.course, 'wikipedia', { artikel: 'Matrizenmultiplikation', abschnitt: 'Nichtkommutativität' }), 'https://de.wikipedia.org/wiki/Matrizenmultiplikation#Nichtkommutativit%C3%A4t');
  assert.equal(wikiUrl(loaded.course, 'wikipedia', { artikel: 'Menge (Mathematik)' }), 'https://de.wikipedia.org/wiki/Menge_(Mathematik)');
  assert.deepEqual(validate(loaded, { strict: true }).errors, []);
});

test('PDF-Werk: Fundstelle mit Nummer, Titel und Stichwort, Kurs bleibt gültig', () => {
  const k = mitPdfWerk();
  assert.equal(werkVon(k.course, 'mathe-grundlagen'), 'pdfwerk');
  const text = fundstelle(k.course, k.werke, 'pdfwerk', { abschnitt: 'Mengen', stichwort: 'Potenzmenge' }, 'de', (v) => `${v.werk}|${v.nr}|${v.titel}|${v.stichwort}`);
  assert.equal(text, 'Ein Werk|1.1|Mengen|Potenzmenge');
  assert.deepEqual(validate(k, { strict: true }).errors, []);
});
test('Check: Wikipedia-Fundstelle braucht einen Artikel, sonst nichts außer dem Abschnitt; quelle nur in Werk-Kapiteln', () => {
  const kopie = structuredClone(loadCourse(join('courses', 'eidl')));
  const doc = kopie.docs.find((d) => d.doc.chapter === 'mathe-grundlagen').doc;
  delete doc.concepts[0].quelle;
  doc.questions[0].quelle = { abschnitt: 'Definition' };
  doc.questions[1].quelle = { artikel: 'Teilmenge', stichwort: 'Notation' };
  doc.questions[2].quelle = { artikel: 'Teilmenge', abschnitt: '  ' };
  kopie.docs.find((d) => d.doc.chapter === 'backpropagation').doc.concepts[0].quelle = { artikel: 'Teilmenge' };
  const fehler = validate(kopie).errors.join('\n');
  assert.match(fehler, /quelle fehlt/);
  assert.match(fehler, /quelle\.artikel fehlt/);
  assert.match(fehler, /quelle\.stichwort gibt es bei Wikipedia nicht/);
  assert.match(fehler, /quelle\.abschnitt ist leer/);
  assert.match(fehler, /quelle gibt es nur in Kapiteln aus einem Werk/);
});

test('Check: PDF-Fundstelle muss aufgelöst sein', () => {
  const k = mitPdfWerk();
  const doc = k.docs.find((d) => d.doc.chapter === 'mathe-grundlagen').doc;
  doc.questions[0].quelle = { abschnitt: 'Mengen', stichwort: 'gibt es nicht' };
  assert.match(validate(k).errors.join('\n'), /nicht aufgelöst/);
});
test('Check: Mengenklammern machen Optionen verschieden', () => {
  const loaded = loadCourse(join('courses', 'eidl'));
  const kopie = structuredClone(loaded);
  const q = kopie.docs.find((d) => d.doc.chapter === 'mathe-grundlagen').doc.questions.find((x) => x.id === 'definitionen-einsetzen-4');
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

test('Schalter sichtbar (PDF-Werk): Pflicht, nur drei Werte, verlinkt braucht url und PDF-Seiten', () => {
  const loaded = mitPdfWerk();
  const fehler = (f) => { const k = structuredClone(loaded); f(k); return validate(k).errors.join('\n'); };
  assert.equal(loaded.course.werke.pdfwerk.sichtbar, 'versteckt');
  assert.match(fehler((k) => { delete k.course.werke.pdfwerk.sichtbar; }), /sichtbar muss versteckt, angezeigt, verlinkt sein/);
  assert.match(fehler((k) => { k.course.werke.pdfwerk.sichtbar = 'an'; }), /sichtbar muss/);
  assert.match(fehler((k) => { k.course.werke.pdfwerk.sichtbar = 'verlinkt'; }), /verlinkt braucht url/);
  assert.doesNotMatch(fehler((k) => { Object.assign(k.course.werke.pdfwerk, { sichtbar: 'verlinkt', url: 'https://example.org/werk.pdf' }); }), /sichtbar|url|pdfseite/);
  assert.match(fehler((k) => { Object.assign(k.course.werke.pdfwerk, { sichtbar: 'verlinkt', url: 'https://example.org/w.pdf' }); delete Object.values(k.werke.pdfwerk.stellen)[0].pdfseite; }), /ohne pdfseite/);
  assert.equal(fehler((k) => { k.course.werke.pdfwerk.sichtbar = 'angezeigt'; }), '');
});

test('Werk Wikipedia: art und url werden geprüft', () => {
  const fehler = (f) => { const k = structuredClone(loadCourse(join('courses', 'eidl'))); f(k); return validate(k).errors.join('\n'); };
  assert.match(fehler((k) => { k.course.werke.wikipedia.art = 'buch'; }), /art muss wikipedia sein/);
  assert.match(fehler((k) => { k.course.werke.wikipedia.url = 'https://example.org/'; }), /art wikipedia braucht url/);
  assert.match(fehler((k) => { k.course.werke.wikipedia.url = 'http://de.wikipedia.org'; }), /art wikipedia braucht url|verlinkt braucht url/);
  assert.equal(fehler((k) => { k.course.werke.wikipedia.url = 'https://en.wikipedia.org/'; }), '');
});
test('Kapitel aus einem Werk: Schlüssel ohne Werk im Namen, kein Skriptkapitel, in chapters', () => {
  const loaded = loadCourse(join('courses', 'eidl'));
  const k = structuredClone(loaded);
  k.course.werke.wikipedia.kapitel['gibt-es-nicht'] = { de: 'X' };
  k.course.werke.wikipedia.kapitel.backpropagation = { de: 'Y' };
  const e = validate(k).errors.join('\n');
  assert.match(e, /werke\.wikipedia\.kapitel\.gibt-es-nicht steht nicht in chapters/);
  assert.match(e, /backpropagation ist ein Kapitel des Skripts/);
});
test('Ein verstecktes Werk: die Prüfung findet Titel und Namen in jeder Textdatei', () => {
  const out = mkdtempSync(join(tmpdir(), 'assess-werk-'));
  mkdirSync(join(out, 'a'));
  writeFileSync(join(out, 'a', 'index.html'), '<p>Grundlagen</p>');
  writeFileSync(join(out, 'a', 'data.de.json'), '{"q":"„Ein Werk“ (Erika Muster)"}');
  writeFileSync(join(out, 'bild.png'), 'Erika Muster');
  assert.deepEqual(nenntIrgendwo(out, ['Ein Werk', 'Erika Muster', 'Max Muster']), [[join('a', 'data.de.json'), 'Ein Werk'], [join('a', 'data.de.json'), 'Erika Muster']]);
});
