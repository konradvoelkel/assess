#!/usr/bin/env node
// Links aus dem Skript auf die Kapitelseiten (DEVELOPMENT_PLAN §3.2, Ablauf docs/SKRIPT_LINKS.md). Erst nach
// dem Launch (Konrad, 2026-11-23); bis dahin nur vorbereitet. Je Kapitel mit eigener Seite eine kursive
// Zeile am Kapitelende, direkt über der Forumszeile, so wie das Skript seine Außenverweise sammelt.
//
//   node tools/skriptlinks.mjs [kurs]                       Liste: Kapitel, Datei im Skript, Zeile
//   node tools/skriptlinks.mjs [kurs] --pruefen [pfad]      prüft einen Skript-Baum in beide Richtungen
//   node tools/skriptlinks.mjs [kurs] --einfuegen <pfad>    schreibt die Zeilen in einen Skript-Baum
//
// Der Pfad ist die Git-Wurzel eines Skripts, Vorgabe `quellen[""]` aus course.yml. --einfuegen nur in einem
// eigenen Worktree und erst mit Konrads Wort: Der Checkout unter `quellen` gehört auch anderen Sitzungen.
// Nur das Hauptskript; Kapitel aus `ds/` (Vorkenntnisse) bleiben außen vor, siehe docs/SKRIPT_LINKS.md.
//
// Exit 0: in Ordnung. 1: Befunde (--pruefen) oder eine Datei ohne Forumszeile (--einfuegen).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCourse, werkVon } from './course.mjs';

// Kapitel mit eigener Seite, in Buchreihenfolge: dieselbe Regel wie in build.mjs (ein Konzept mit Frage).
export function kapitelMitSeite({ course, docs }) {
  const mitFrage = new Set(docs.flatMap(({ doc }) => (doc.questions ?? []).map((q) => q.concept)));
  const hat = new Set(docs.filter(({ doc }) => (doc.concepts ?? []).some((c) => mitFrage.has(c.id))).map(({ doc }) => doc.chapter));
  return course.chapters.filter((ch) => hat.has(ch));
}

export const seitenUrl = (origin, kurs, ch) => `${origin}/${kurs}/${ch}/`;

export const linkZeile = (url) =>
  `*Sitzt dieses Kapitel? [Prüfen Sie sich im Assessment-Center](${url}): Multiple-Choice-Fragen mit Rückmeldung, Ihre Antworten bleiben im Browser.*`;

// Seitenadresse einer Skriptdatei: `part-lernen/09-backpropagation.md` → `backpropagation`.
export const slugVonDatei = (pfad) => basename(pfad).replace(/\.(md|ipynb)$/, '').replace(/^\d+-/, '');

const FORUM = /^\*Frage zu diesem Kapitel\?/m;
const linkMuster = (origin) => new RegExp(`${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/[a-z0-9-]+/([a-z0-9/-]+?)/?\\)`, 'g');

// Befunde für eine Datei: genau ein Link, und der zeigt auf die eigene Kapitelseite (soll = null: keiner).
export function pruefeText(text, { origin, soll }) {
  const gefunden = [...text.matchAll(linkMuster(origin))].map((m) => m[0].slice(0, -1).replace(/\/?$/, '/'));
  if (soll === null) return gefunden.length ? [`Link auf ${gefunden[0]}, aber keine Kapitelseite`] : [];
  if (gefunden.length === 0) return ['kein Link auf die Kapitelseite'];
  if (gefunden.length > 1) return [`${gefunden.length} Links, erwartet genau einen`];
  return gefunden[0] === soll ? [] : [`Link nennt ${gefunden[0]}, erwartet ${soll}`];
}

// Fügt die Zeile als eigenen Absatz vor der Forumszeile ein; null, wenn es keine Forumszeile gibt.
export function fuegeEin(text, zeile) {
  if (text.includes(zeile)) return text;
  const m = text.match(FORUM);
  if (!m) return null;
  return `${text.slice(0, m.index)}${zeile}\n\n${text.slice(m.index)}`;
}

function readEnv(file) {
  const env = {};
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) env[m[1]] = m[2];
  }
  return env;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const flag = args.find((a) => a.startsWith('--'));
  const kurs = args[0] && !args[0].startsWith('--') ? args[0] : 'eidl';
  const loaded = loadCourse(join('courses', kurs));
  const origin = readEnv(join('site', 'site.env')).SITE_ORIGIN;
  const nachFlag = flag ? args[args.indexOf(flag) + 1] : undefined;
  const wurzel = nachFlag ?? loaded.course.quellen?.[''];
  if (!wurzel) { console.error('course.yml: quellen[""] fehlt'); process.exit(2); }

  const seiten = kapitelMitSeite(loaded).filter((ch) => !ch.includes('/') && !werkVon(loaded.course, ch));
  const dateien = execFileSync('git', ['-C', wurzel, 'ls-files', '*.md'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  // Kapiteldateien: die Seiten mit Forumszeile (alle Kapitel, auch die ohne Seite hier).
  const kapitelDateien = dateien.filter((f) => FORUM.test(readFileSync(join(wurzel, f), 'utf8')));
  const dateiVon = new Map(kapitelDateien.map((f) => [slugVonDatei(f), f]));

  let befunde = 0;
  const melde = (msg) => { befunde++; console.log(msg); };
  for (const ch of seiten) if (!dateiVon.has(ch)) melde(`${ch}: keine Kapiteldatei mit Forumszeile im Skript`);

  if (flag === '--pruefen') {
    for (const f of kapitelDateien) {
      const ch = slugVonDatei(f);
      const soll = seiten.includes(ch) ? seitenUrl(origin, kurs, ch) : null;
      for (const b of pruefeText(readFileSync(join(wurzel, f), 'utf8'), { origin, soll })) melde(`${f}: ${b}`);
    }
    console.log(befunde ? `${befunde} Befunde` : `${seiten.length} Kapitel verlinken ihre Seite, keine Datei verlinkt eine fremde`);
  } else if (flag === '--einfuegen') {
    let geschrieben = 0;
    for (const ch of seiten) {
      const f = dateiVon.get(ch);
      if (!f) continue;
      const alt = readFileSync(join(wurzel, f), 'utf8');
      const neu = fuegeEin(alt, linkZeile(seitenUrl(origin, kurs, ch)));
      if (neu === null) { melde(`${f}: keine Forumszeile`); continue; }
      if (neu !== alt) { writeFileSync(join(wurzel, f), neu); geschrieben++; }
    }
    console.log(`${geschrieben} Dateien geändert`);
  } else {
    for (const ch of seiten) console.log(`${dateiVon.get(ch) ?? '(fehlt)'}\n  ${linkZeile(seitenUrl(origin, kurs, ch))}`);
    const ohne = kapitelDateien.filter((f) => !seiten.includes(slugVonDatei(f)));
    console.log(`\n${seiten.length} Kapitel mit Seite; ohne Seite (keine Zeile): ${ohne.join(', ') || '—'}`);
  }
  process.exit(befunde ? 1 : 0);
}
