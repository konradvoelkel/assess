// Lädt einen Kurs aus courses/<kurs>/ (Format: docs/CONTENT_FORMAT.md) und prüft ihn. check.mjs gibt
// die Befunde aus, build.mjs bricht bei Fehlern ab; beide benutzen dieselbe Prüfung.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import YAML from 'yaml';
import { analyseGraph } from '../web/engine.js';
import { render, plain } from './render.mjs';
import { styleIssues } from './stil.mjs';

export const TYPES = ['begriff', 'aussage', 'rechnen', 'formel', 'code', 'warum', 'fehler'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const fileForChapter = (key) => `${key.replaceAll('/', '__')}.yml`;

export function loadCourse(dir) {
  const course = YAML.parse(readFileSync(join(dir, 'course.yml'), 'utf8'));
  const anchors = JSON.parse(readFileSync(join(dir, 'skript-anchors.json'), 'utf8'));
  const contentDir = join(dir, 'content');
  const files = existsSync(contentDir) ? readdirSync(contentDir).filter((f) => f.endsWith('.yml')).sort() : [];
  const docs = files.map((f) => ({ file: f, doc: YAML.parse(readFileSync(join(contentDir, f), 'utf8')) ?? {} }));
  return { dir, course, anchors, docs };
}

// Ein Level-Scope darf `ds/*` enthalten; das Ergebnis ist die Menge der Kapitel-Schlüssel.
export function expandScope(scope, chapters) {
  const out = new Set();
  for (const s of scope) {
    if (s.endsWith('/*')) { for (const c of chapters) if (c.startsWith(s.slice(0, -1))) out.add(c); }
    else out.add(s);
  }
  return out;
}

export function validate({ course, anchors, docs }, { strict = false, minQuestions = 3 } = {}) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);
  const langs = course.languages ?? [];
  if (!langs.length) err('course.yml: languages fehlt');
  const chapterIndex = new Map((course.chapters ?? []).map((c, i) => [c, i]));

  const needText = (obj, keys, where) => {
    for (const l of langs) {
      if (!obj?.[l]) { err(`${where}: Sprache ${l} fehlt`); continue; }
      for (const k of keys) if (obj[l][k] == null || obj[l][k] === '') err(`${where}: ${l}.${k} fehlt`);
    }
  };
  needText(course, ['title', 'short'], 'course.yml');
  if (course.melden != null) {
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(course.melden.an ?? '')) err('course.yml: melden.an ist keine E-Mail-Adresse');
    if (!course.melden.team) err('course.yml: melden.team fehlt');
  }

  for (const lv of course.levels ?? []) {
    needText(lv, ['label', 'blurb'], `Level ${lv.id}`);
    for (const s of lv.scope) if (!s.endsWith('/*') && !chapterIndex.has(s)) err(`Level ${lv.id}: Kapitel ${s} steht nicht in chapters`);
  }

  const concepts = [];
  const questions = [];
  const seenChapters = new Set();
  for (const { file, doc } of docs) {
    const ch = doc.chapter;
    if (!chapterIndex.has(ch)) { err(`${file}: chapter ${ch} steht nicht in course.yml`); continue; }
    if (fileForChapter(ch) !== file) err(`${file}: Dateiname passt nicht zu chapter ${ch}`);
    seenChapters.add(ch);
    for (const c of doc.concepts ?? []) concepts.push({ ...c, chapter: ch, file });
    for (const q of doc.questions ?? []) questions.push({ ...q, chapter: ch, file });
  }
  for (const ch of chapterIndex.keys()) if (!seenChapters.has(ch)) warn(`Kapitel ${ch} hat keine Inhaltsdatei`);

  const byId = new Map();
  for (const c of concepts) {
    const where = `${c.file}: Konzept ${c.id}`;
    if (!ID.test(c.id ?? '')) err(`${where}: ID nicht kebab-case`);
    if (byId.has(c.id)) err(`${where}: doppelt (auch in ${byId.get(c.id).file})`);
    byId.set(c.id, c);
    c.requires ??= [];
    if (c.requires_external?.length) err(`${where}: requires_external noch nicht aufgelöst`);
    if (c.anchor && !anchors[c.chapter]?.anchors?.[c.anchor]) err(`${where}: Anker ${c.anchor} gibt es im Skript nicht`);
    needText(c, ['label', 'summary'], where);
    for (const l of langs) {
      try {
        render(c[l]?.label ?? '', `${where} label`, { block: false });
        render(c[l]?.summary ?? '', `${where} summary`, { block: false });
      } catch (e) { err(e.message); }
    }
  }
  for (const c of concepts) {
    for (const r of c.requires) {
      const rc = byId.get(r);
      if (!rc) { err(`${c.file}: ${c.id} braucht unbekanntes ${r}`); continue; }
      if (chapterIndex.get(rc.chapter) > chapterIndex.get(c.chapter)) err(`${c.file}: ${c.id} braucht ${r} aus späterem Kapitel ${rc.chapter}`);
    }
  }
  let graph = null;
  if (!errors.some((e) => e.includes('unbekanntes'))) {
    try { graph = analyseGraph(concepts); } catch (e) { err(`Graph: ${e.message}`); }
  }
  // Transitiv reduziert: Eine direkte Kante, die auch über einen Umweg erreichbar ist, ist überflüssig.
  if (graph) {
    const anc = new Map();
    for (const id of graph.order) {
      const s = new Set();
      for (const r of byId.get(id).requires) { s.add(r); for (const a of anc.get(r)) s.add(a); }
      anc.set(id, s);
    }
    for (const c of concepts) for (const r of c.requires) if (c.requires.some((o) => o !== r && anc.get(o).has(r))) warn(`${c.file}: ${c.id} -> ${r} ist auch indirekt erreichbar`);
  }

  const qById = new Map();
  const perConcept = new Map(concepts.map((c) => [c.id, []]));
  let longestCorrect = 0;
  const groups = new Map(); // Gruppe fast gleicher Fragen -> Anzahl
  for (const q of questions) {
    const where = `${q.file}: Frage ${q.id}`;
    if (!ID.test(q.id ?? '')) err(`${where}: ID nicht kebab-case`);
    if (qById.has(q.id)) err(`${where}: doppelt`);
    qById.set(q.id, q);
    if (!byId.has(q.concept)) err(`${where}: unbekanntes Konzept ${q.concept}`);
    else perConcept.get(q.concept).push(q);
    if (![1, 2, 3].includes(q.difficulty)) err(`${where}: difficulty muss 1, 2 oder 3 sein`);
    if (!TYPES.includes(q.type)) err(`${where}: type ${q.type} unbekannt`);
    if (q.anchor && !anchors[q.chapter]?.anchors?.[q.anchor]) err(`${where}: Anker ${q.anchor} gibt es im Skript nicht`);
    if (q.group != null) {
      if (!ID.test(q.group)) err(`${where}: group nicht kebab-case`);
      else groups.set(q.group, (groups.get(q.group) ?? 0) + 1);
    }
    needText(q, ['q', 'options', 'explain'], where);
    let n = null;
    for (const l of langs) {
      const t = q[l];
      if (!t?.options) continue;
      if (!Array.isArray(t.options) || t.options.length < 2 || t.options.length > 4) { err(`${where}: ${l}.options braucht 2–4 Einträge`); continue; }
      if (n != null && n !== t.options.length) err(`${where}: Sprachen haben unterschiedlich viele Optionen`);
      n = t.options.length;
      const norm = t.options.map((o) => plain(o).toLowerCase());
      if (new Set(norm).size !== norm.length) err(`${where}: ${l}: zwei Optionen gleich`);
      try {
        render(t.q, `${where} q`);
        render(t.explain, `${where} explain`);
        t.options.forEach((o, i) => render(o, `${where} option ${i}`, { block: false }));
      } catch (e) { err(e.message); }
      for (const s of styleIssues(q, l)) (s.level === 'error' ? err : warn)(`${where}: ${l}: ${s.msg}`);
      // Bei Wahr/Falsch ist „Falsch“ immer länger; dort sagt die Länge nichts.
      if (l === langs[0] && q.type !== 'aussage' && Number.isInteger(q.correct) && q.correct < n) {
        const len = norm.map((o) => o.length);
        if (len[q.correct] > Math.max(...len.filter((_, i) => i !== q.correct)) * 1.2) longestCorrect++;
      }
    }
    if (!Number.isInteger(q.correct) || q.correct < 0 || (n != null && q.correct >= n)) err(`${where}: correct außerhalb der Optionen`);
  }
  for (const [g, n] of groups) if (n < 2) warn(`Gruppe ${g} hat nur eine Frage`);
  if (questions.length && longestCorrect / questions.length > 0.3) warn(`${longestCorrect} von ${questions.length} Fragen: die richtige Option ist deutlich die längste`);

  const inSomeLevel = new Set();
  for (const lv of course.levels ?? []) {
    const chs = expandScope(lv.scope, course.chapters);
    for (const c of concepts) if (chs.has(c.chapter)) inSomeLevel.add(c.id);
  }
  if (questions.length || strict) {
    for (const c of concepts) {
      if (!inSomeLevel.has(c.id)) continue;
      const qs = perConcept.get(c.id);
      const msg = qs.length < minQuestions ? `${c.id}: nur ${qs.length} Fragen (mindestens ${minQuestions})` : null;
      if (msg) (strict ? err : warn)(msg);
      if (qs.length >= minQuestions && new Set(qs.map((q) => q.difficulty)).size < 2) warn(`${c.id}: alle Fragen gleich schwer`);
    }
  }
  return { errors, warnings, concepts, questions, graph, byId };
}
