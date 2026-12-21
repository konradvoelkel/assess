#!/usr/bin/env node
// Fundstellen in einem Werk ohne verlinkbare HTML-Fassung (ein Werk als PDF; Werke der Art wikipedia brauchen das
// nicht). Die Inhalte verweisen **semantisch**: auf einen Abschnitt über seinen Titel und auf ein
// Stichwort darin, nie auf Nummern oder Seiten. Dieses Werkzeug liest das PDF (pdftotext, Poppler), findet
// Gliederung und Seiten, löst jede Fundstelle aus `courses/<kurs>/content/` auf und prüft, dass das
// Stichwort im Text des Abschnitts vorkommt. Es schreibt `courses/<kurs>/werke/<werk>.json`: Gliederung
// (Nummer, Titel, Seite) und die aufgelösten Fundstellen (dazu die PDF-Seite für Links). Nummern und Seiten darin sind abgeleitet und
// kommen mit einer neuen Fassung des Werks von selbst mit; check.mjs verlangt, dass jede Fundstelle
// darin steht. Der Text des Werks landet nirgends im Repo.
//
//   node tools/werkstellen.mjs <kurs> <werk> <pdf>
//   node tools/werkstellen.mjs eidl mein-werk quellen/mein-werk/skript.pdf
//
// Exit 0: alle Fundstellen aufgelöst. 1: Fundstellen, die es so nicht gibt (Liste auf stderr).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCourse, werkVon } from './course.mjs';

// Für den Vergleich: Silbentrennung am Zeilenende aufheben, Leerraum und Groß-/Kleinschreibung einebnen.
export const eben = (s) => String(s).replace(/(\p{L})-\s*\n\s*(\p{L})/gu, '$1$2').replace(/\s+/g, ' ').trim().toLowerCase();

// Inhaltsverzeichnis: „1.3   Abbildungen . . . . 18“, „1 Grundlagen        1“, „10.1 Potenzreihen . . . 309“.
export function gliederung(text) {
  const seiten = text.split('\f');
  const ende = seiten.findIndex((s) => /^\s*Kapitel 1\s*$/m.test(s)); // erste Seite des Haupttexts
  const vz = seiten.slice(0, ende < 0 ? 12 : ende).join('\n');
  const abschnitte = [];
  for (const zeile of vz.split('\n')) {
    const m = zeile.match(/^\s*(\d+(?:\.\d+)*)\s+(.+?)(?:\s*\.(?:\s*\.)+)?\s+(\d+)\s*$/);
    if (!m) continue;
    const titel = m[2].replace(/\s+/g, ' ').replace(/[\s.]+$/, '').trim();
    abschnitte.push({ nr: m[1], titel, seite: Number(m[3]) });
  }
  // Pfad aus den Elternabschnitten: „Grundlagen › Abbildungen“.
  const nachNr = new Map(abschnitte.map((a) => [a.nr, a]));
  for (const a of abschnitte) {
    const teile = a.nr.split('.');
    a.pfad = teile.map((_, i) => nachNr.get(teile.slice(0, i + 1).join('.'))?.titel).filter(Boolean);
  }
  // Gedruckte Seitenzahl → Index der PDF-Seite: die letzte nicht leere Zeile jeder Seite.
  const index = new Map();
  seiten.forEach((s, i) => {
    const zeilen = s.split('\n').map((z) => z.trim()).filter(Boolean);
    const n = Number(zeilen.at(-1));
    if (Number.isInteger(n) && !index.has(n)) index.set(n, i);
  });
  return { abschnitte, seiten, index };
}

// Ein Abschnitt per Titel oder per Pfad („Lineare Abbildungen › Anwendung“), eindeutig oder gar nicht.
export function finde(abschnitte, angabe) {
  const teile = String(angabe).split('›').map((s) => eben(s));
  const passt = abschnitte.filter((a) => {
    const p = a.pfad.map(eben);
    return teile.length <= p.length && teile.every((t, i) => p[p.length - teile.length + i] === t);
  });
  return passt.length === 1 ? passt[0] : passt.length ? { mehrdeutig: passt.map((a) => a.nr) } : null;
}

// Überschrift eines Abschnitts im Haupttext: „1.3   Abbildungen“ am Zeilenanfang.
const ueberschrift = (a) => new RegExp(`^\\s*${a.nr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+${a.titel.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')}\\s*$`, 'm');

// Text eines Abschnitts ohne seine Überschrift: von der Zeile nach der Überschrift bis vor die Überschrift
// des nächsten Abschnitts derselben oder höheren Ebene (Seiten teilen sich oft zwei Abschnitte).
export function abschnittsText({ abschnitte, seiten, index }, a) {
  const tiefe = a.nr.split('.').length;
  const i = abschnitte.indexOf(a);
  const naechster = abschnitte.slice(i + 1).find((b) => b.nr.split('.').length <= tiefe);
  const von = index.get(a.seite);
  const bis = naechster ? index.get(naechster.seite) : seiten.length - 1;
  if (von == null) return '';
  let text = seiten.slice(von, (bis ?? von) + 1).join('\n');
  const anfang = text.match(ueberschrift(a));
  if (anfang) text = text.slice(anfang.index + anfang[0].length);
  // Ende: die früheste Überschrift eines späteren Abschnitts, der kein Unterabschnitt ist. Kapitelüberschriften
  // stehen im Haupttext als „Kapitel 2“ statt „2 Titel“; dann endet der Text am ersten Abschnitt darin.
  const bisSeite = naechster?.seite ?? Infinity;
  let ende = text.length;
  for (const b of abschnitte.slice(i + 1)) {
    if (b.seite > bisSeite) break;
    if (b.nr.startsWith(`${a.nr}.`)) continue;
    const m = text.match(ueberschrift(b));
    if (m && m.index < ende) ende = m.index;
  }
  return text.slice(0, ende);
}

// Kommt das Stichwort als ganzes Wort (bzw. ganze Wendung) im Text vor? „Differenz“ trifft nicht „Differenzieren“.
export function enthaelt(text, stichwort) {
  const t = eben(text);
  const w = eben(stichwort).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}])${w}(?![\\p{L}\\p{N}])`, 'u').test(t);
}

export const schluessel = (q) => `${q.abschnitt}|${q.stichwort ?? ''}`;

// Alle Fundstellen eines Werks in den Inhalten (Konzepte und Fragen seiner Kapitel, werke.<werk>.kapitel).
export function fundstellen(loaded, werk) {
  const out = [];
  for (const { file, doc } of loaded.docs) {
    if (werkVon(loaded.course, doc.chapter) !== werk) continue;
    for (const x of [...(doc.concepts ?? []), ...(doc.questions ?? [])]) if (x.quelle) out.push({ wo: `${file}: ${x.id}`, quelle: x.quelle });
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [kurs, werk, pdf] = process.argv.slice(2);
  if (!kurs || !werk || !pdf) { console.error('node tools/werkstellen.mjs <kurs> <werk> <pdf>'); process.exit(2); }
  const dir = join('courses', kurs);
  const loaded = loadCourse(dir);
  const angaben = loaded.course.werke?.[werk];
  if (!angaben) { console.error(`course.yml: werke.${werk} fehlt`); process.exit(2); }
  const text = execFileSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8', maxBuffer: 256 << 20 });
  const g = gliederung(text);
  if (g.abschnitte.length < 10) { console.error(`${pdf}: Inhaltsverzeichnis nicht gefunden`); process.exit(2); }
  const stellen = {};
  const fehler = [];
  for (const { wo, quelle } of fundstellen(loaded, werk)) {
    const a = finde(g.abschnitte, quelle.abschnitt);
    if (!a) { fehler.push(`${wo}: Abschnitt „${quelle.abschnitt}“ gibt es nicht`); continue; }
    if (a.mehrdeutig) { fehler.push(`${wo}: Abschnitt „${quelle.abschnitt}“ ist mehrdeutig (${a.mehrdeutig.join(', ')}), mit „Eltern › Titel“ angeben`); continue; }
    if (quelle.stichwort && !enthaelt(abschnittsText(g, a), quelle.stichwort)) {
      fehler.push(`${wo}: Stichwort „${quelle.stichwort}“ steht nicht in ${a.nr} „${a.titel}“`);
      continue;
    }
    // pdfseite (1-basiert, für #page= im Link) weicht von der gedruckten Seite ab: römisch gezähltes Vorwort.
    stellen[schluessel(quelle)] = { nr: a.nr, titel: a.titel, seite: a.seite, pdfseite: g.index.get(a.seite) + 1 };
  }
  const datei = join(dir, 'werke', `${werk}.json`);
  mkdirSync(join(dir, 'werke'), { recursive: true });
  const kopf = text.split('\f')[0].split('\n').map((z) => z.trim()).filter(Boolean);
  writeFileSync(datei, `${JSON.stringify({ werk, fassung: kopf.at(-1) ?? '', abschnitte: g.abschnitte.map(({ nr, titel, seite }) => ({ nr, titel, seite })), stellen }, null, 1)}\n`);
  for (const f of fehler) console.error(f);
  console.log(`${datei}: ${g.abschnitte.length} Abschnitte, ${Object.keys(stellen).length} Fundstellen${fehler.length ? `, ${fehler.length} nicht aufgelöst` : ''}`);
  process.exit(fehler.length ? 1 : 0);
}
