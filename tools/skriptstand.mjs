#!/usr/bin/env node
// Hat sich das Skript seit dem Stand geändert, aus dem Graph und Fragen zuletzt nachgezogen sind, und was
// trifft das? Vergleicht je Skript den Commit `skriptstand` aus course.yml mit HEAD des lokalen Checkouts
// (`quellen`), ordnet jede geänderte Zeile über den MyST-Bau ihrem Abschnitt zu und nennt die Konzepte mit
// Anker in diesen Abschnitten. Prüft außerdem, ob jeder benutzte Anker im neuen Bau noch existiert.
// Schreibt nichts außer der Arbeitsliste bei --json. Ablauf: DEVELOPMENT_PLAN §2.1.
//
//   node tools/skriptstand.mjs [kurs] [--json <datei>] [--quelle <präfix>=<pfad> ...]
//
// --quelle ersetzt einen Pfad aus `quellen`, etwa durch einen Worktree, wenn der Checkout gerade auf einem
// fremden Zweig steht (Präfix leer für das Hauptskript: `--quelle =/pfad`).
//
// Exit 0: nichts zu tun. 1: nachziehen. 2: Checkout oder Bau fehlt oder ist älter als HEAD.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileForChapter, loadCourse } from './course.mjs';
import { anchorsOf, parseDiff, readBuild, sectionOf } from './skript.mjs';

const args = process.argv.slice(2);
const jsonAt = args.indexOf('--json');
const jsonOut = jsonAt >= 0 ? args.splice(jsonAt, 2)[1] : null;
const quelleOverride = {};
for (let i; (i = args.indexOf('--quelle')) >= 0;) {
  const [prefix, ...rest] = args.splice(i, 2)[1].split('=');
  quelleOverride[prefix] = rest.join('=');
}
const kurs = args[0] ?? 'eidl';
const loaded = loadCourse(join('courses', kurs));
const { course } = loaded;

const fail = (msg) => { console.error(msg); process.exit(2); };
const git = (root, ...a) => execFileSync('git', ['-C', root, '-c', 'core.quotepath=false', ...a], { encoding: 'utf8', maxBuffer: 64 << 20 });

if (!course.quellen || !course.skriptstand) fail(`quellen (courses/<kurs>/quellen.local.yml, Pfade der lokalen Skript-Checkouts) oder skriptstand (course.yml) fehlen`);

const concepts = loaded.docs.flatMap(({ doc }) => (doc.concepts ?? []).map((c) => ({ ...c, chapter: doc.chapter })));
const questions = loaded.docs.flatMap(({ doc }) => (doc.questions ?? []).map((q) => ({ ...q, chapter: doc.chapter })));
const perConcept = new Map();
for (const q of questions) perConcept.set(q.concept, (perConcept.get(q.concept) ?? 0) + 1);

const pages = {};
const worklist = { kurs, skripte: [], kapitel: [], sonstige: [], anker: {} };
let todo = false;

for (const [prefix, root] of Object.entries({ ...course.quellen, ...quelleOverride })) {
  const name = prefix || kurs;
  const stand = course.skriptstand[prefix];
  if (typeof stand !== 'string') fail(`course.yml: skriptstand.${prefix || '""'} muss ein String in Anführungszeichen sein, nicht ${stand}`);
  if (!existsSync(join(root, '.git'))) fail(`${name}: kein Git-Checkout unter ${root}`);
  const htmlDir = join(root, '_build', 'html');
  if (!existsSync(htmlDir)) fail(`${name}: ${htmlDir} fehlt, erst das Skript bauen (myst build --html)`);
  const head = git(root, 'rev-parse', '--short', 'HEAD').trim();
  // Nur Commits, die Seiten ändern, machen den Bau alt; ein Metadaten-Commit nicht.
  const headTime = Number(git(root, 'log', '-1', '--format=%ct', 'HEAD', '--', '*.md', '*.ipynb', 'myst.yml').trim() || 0) * 1000;
  const built = Math.max(...readdirSync(htmlDir).filter((f) => f.endsWith('.json')).map((f) => statSync(join(htmlDir, f)).mtimeMs));
  if (built < headTime) fail(`${name}: Der Bau unter _build/html ist älter als der letzte Commit an den Seiten, erst das Skript bauen (myst build --html)`);
  const dirty = git(root, 'status', '--porcelain', '--untracked-files=no').trim();
  const commits = git(root, 'log', '--format=%h %ad %s', '--date=short', `${stand}..HEAD`).trim().split('\n').filter(Boolean);

  Object.assign(pages, readBuild(prefix, htmlDir));
  const byFile = new Map(Object.entries(pages).filter(([k]) => (prefix ? k.startsWith(`${prefix}/`) : !k.includes('/'))).map(([k, p]) => [p.file, k]));

  console.log(`${name}: Stand ${stand}, HEAD ${head}, ${commits.length ? `${commits.length} Commits dazwischen` : 'gleich'}${dirty ? ' (uncommittete Änderungen zählen nicht)' : ''}`);
  for (const c of commits) console.log(`  ${c}`);
  worklist.skripte.push({ prefix, root, stand, head, commits });
  if (!commits.length) continue;
  todo = true;

  for (const [file, hunks] of parseDiff(git(root, 'diff', '-U0', '--no-color', stand, 'HEAD'))) {
    const del = hunks.reduce((s, h) => s + h.del, 0);
    const add = hunks.reduce((s, h) => s + h.add, 0);
    const key = byFile.get(file);
    if (!key) { worklist.sonstige.push({ prefix, file, del, add }); continue; }
    const heads = pages[key].headings;
    const sections = [...new Set(hunks.map((h) => sectionOf(heads, h.line) ?? ''))];
    const inCourse = (course.chapters ?? []).includes(key);
    const here = concepts.filter((c) => c.chapter === key);
    const hit = here.filter((c) => c.anchor && sections.includes(c.anchor));
    const noAnchor = here.filter((c) => !c.anchor);
    const anchored = new Set(here.map((c) => c.anchor).filter(Boolean));
    worklist.kapitel.push({
      key, prefix, file, contentFile: inCourse ? `courses/${kurs}/content/${fileForChapter(key)}` : null, del, add,
      hunks: hunks.map((h) => ({ ...h, section: sectionOf(heads, h.line) })),
      sections, concepts: hit.map((c) => c.id), conceptsOhneAnker: noAnchor.map((c) => c.id),
      sectionsOhneKonzept: sections.filter((s) => s && !anchored.has(s)),
      fragen: hit.concat(noAnchor).reduce((s, c) => s + (perConcept.get(c.id) ?? 0), 0),
    });
  }
}

// Anker: was benutzt wird, muss im neuen Bau stehen; was wegfällt oder neu ist, zeigt Umbauten der Gliederung.
const now = anchorsOf(pages);
const before = loaded.anchors;
const missing = [];
for (const x of [...concepts, ...questions]) {
  if (x.anchor && !now[x.chapter]?.anchors?.[x.anchor]) missing.push(`${x.chapter}#${x.anchor} (${x.id})`);
}
const gone = [];
const added = [];
for (const key of new Set([...Object.keys(before), ...Object.keys(now)])) {
  const a = Object.keys(before[key]?.anchors ?? {});
  const b = Object.keys(now[key]?.anchors ?? {});
  for (const id of a) if (!b.includes(id)) gone.push(`${key}#${id}`);
  for (const id of b) if (!a.includes(id)) added.push(`${key}#${id}`);
}
worklist.anker = { fehlen: missing, weg: gone, neu: added };
if (missing.length || gone.length || added.length) todo = true;

if (worklist.kapitel.length) {
  console.log(`\nGeänderte Kapitel (−Zeilen +Zeilen, betroffene Konzepte mit Anker / ohne Anker, Fragen daran):`);
  for (const k of worklist.kapitel) {
    const tag = k.contentFile ? '' : '  [nicht im Kurs]';
    console.log(`  ${k.key.padEnd(36)} −${k.del} +${k.add}  ${k.concepts.length}/${k.conceptsOhneAnker.length} Konzepte, ${k.fragen} Fragen${tag}`);
    if (k.sectionsOhneKonzept.length) console.log(`    Abschnitte ohne Konzept: ${k.sectionsOhneKonzept.join(', ')}`);
  }
}
if (worklist.sonstige.length) {
  console.log(`\nAndere Dateien (Folien, Glossar, Notizen; von Hand ansehen):`);
  for (const s of worklist.sonstige) console.log(`  ${(s.prefix ? s.prefix + ':' : '') + s.file}  −${s.del} +${s.add}`);
}
console.log(`\nAnker: ${missing.length} benutzte fehlen im neuen Bau, ${gone.length} weggefallen, ${added.length} neu`);
for (const m of missing) console.log(`  fehlt: ${m}`);
for (const g of gone) console.log(`  weg:   ${g}`);
for (const a of added) console.log(`  neu:   ${a}`);

if (jsonOut) writeFileSync(jsonOut, JSON.stringify(worklist, null, 1) + '\n');
if (!todo) { console.log('\nNichts zu tun.'); process.exit(0); }
console.log(`\nNachziehen nach DEVELOPMENT_PLAN §2.1; danach skriptstand in course.yml auf HEAD setzen.`);
process.exit(1);
