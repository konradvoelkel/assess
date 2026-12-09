// Lädt einen Kurs aus courses/<kurs>/ (Format: docs/CONTENT_FORMAT.md) und prüft ihn. check.mjs gibt
// die Befunde aus, build.mjs bricht bei Fehlern ab; beide benutzen dieselbe Prüfung.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import YAML from 'yaml';
import { analyseGraph } from '../web/engine.js';
import { render, plain } from './render.mjs';
import { styleIssues } from './stil.mjs';

export const TYPES = ['begriff', 'aussage', 'rechnen', 'formel', 'code', 'warum', 'fehler'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const fileForChapter = (key) => `${key.replaceAll('/', '__')}.yml`;

export function loadCourse(dir) {
  const course = YAML.parse(readFileSync(join(dir, 'course.yml'), 'utf8'));
  // Wo die Skripte lokal liegen, steht in quellen.local.yml (gitignoriert, kein Pfad einer bestimmten Maschine im Repo):
  // ein Zuordnung Skriptpräfix -> Wurzel des Checkouts (Git-Wurzel, darin _build/html), `~/` für das Home-Verzeichnis.
  const lokal = join(dir, 'quellen.local.yml');
  if (existsSync(lokal)) course.quellen = { ...(course.quellen ?? {}), ...(YAML.parse(readFileSync(lokal, 'utf8')) ?? {}) };
  for (const [k, v] of Object.entries(course.quellen ?? {})) if (typeof v === 'string' && v.startsWith('~/')) course.quellen[k] = join(homedir(), v.slice(2));
  const anchors = JSON.parse(readFileSync(join(dir, 'skript-anchors.json'), 'utf8'));
  const contentDir = join(dir, 'content');
  const files = existsSync(contentDir) ? readdirSync(contentDir).filter((f) => f.endsWith('.yml')).sort() : [];
  const docs = files.map((f) => ({ file: f, doc: YAML.parse(readFileSync(join(contentDir, f), 'utf8')) ?? {} }));
  // Gliederung und aufgelöste Fundstellen der Werke ohne HTML-Fassung (tools/werkstellen.mjs).
  const werke = {};
  for (const name of Object.keys(course.werke ?? {})) {
    const f = join(dir, 'werke', `${name}.json`);
    if (existsSync(f)) werke[name] = JSON.parse(readFileSync(f, 'utf8'));
  }
  return { dir, course, anchors, docs, werke };
}

// Kapitel aus einem Werk ohne HTML-Fassung: das Werk, unter dessen `kapitel` in course.yml es steht, oder null.
// Der Kapitelschlüssel trägt das Werk nicht im Namen (`mathe-grundlagen`, nicht `werk/…`), damit weder die
// Adresse noch die ausgelieferten Daten das Werk verraten, solange es versteckt ist.
export function werkVon(course, chapter) {
  for (const [name, w] of Object.entries(course.werke ?? {})) if (w?.kapitel?.[chapter]) return name;
  return null;
}

export const stellenSchluessel = (q) => `${q.abschnitt}|${q.stichwort ?? ''}`;

// Wie ein Werk auf der Seite erscheint (`sichtbar` in course.yml): `versteckt` nennt es nirgends (die
// Fundstellen bleiben im Inhalt und werden weiter geprüft), `angezeigt` nennt die Fundstelle als Text,
// `verlinkt` zusätzlich mit Link auf die Seite im PDF (`url`).
export const SICHTBARKEIT = ['versteckt', 'angezeigt', 'verlinkt'];
export const werkSichtbar = (course, werk) => course.werke?.[werk]?.sichtbar;

// Ein Werk der Art `wikipedia` hat keine PDF-Datei: die Fundstelle ist ein Artikel (`quelle.artikel`) und optional ein
// Abschnitt darin (`quelle.abschnitt`), der Link wird daraus gebaut. `url` des Werks ist die Wurzel der Sprachausgabe
// (https://de.wikipedia.org). Es wird nur verlinkt, nicht abgeschrieben; Wortlaut aus Wikipedia bräuchte Namensnennung.
export const istWiki = (course, werk) => course.werke?.[werk]?.art === 'wikipedia';
export function wikiUrl(course, werk, quelle) {
  const anker = quelle.abschnitt ? `#${encodeURIComponent(quelle.abschnitt.replaceAll(' ', '_'))}` : '';
  return `${course.werke[werk].url.replace(/\/$/, '')}/wiki/${encodeURIComponent(quelle.artikel.replaceAll(' ', '_'))}${anker}`;
}

// Fundstelle als Text: „Ein Werk“ (Autoren), Abschnitt 1.3 „Abbildungen“, S. 18,
// Stichwort „Urbild“. Nummer und Seite kommen aus werke/<werk>.json, die Angabe im Inhalt ist nur Titel und
// Stichwort. null, wenn die Stelle (noch) nicht aufgelöst ist.
export function fundstelle(course, werke, werk, quelle, lang, fmt) {
  const s = werke[werk]?.stellen?.[stellenSchluessel(quelle)];
  if (!s) return null;
  const w = course.werke[werk];
  return fmt({ werk: w[lang].titel, autoren: w.autoren, nr: s.nr, titel: s.titel, seite: s.seite, pdfseite: s.pdfseite, stichwort: quelle.stichwort ?? '' });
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

export function validate({ course, anchors, docs, werke = {} }, { strict = false, minQuestions = 3 } = {}) {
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

  for (const [name, w] of Object.entries(course.werke ?? {})) {
    if (!ID.test(name)) err(`course.yml: werke.${name}: Name nicht kebab-case`);
    if (!w.autoren) err(`course.yml: werke.${name}.autoren fehlt`);
    for (const l of langs) if (!w[l]?.titel) err(`course.yml: werke.${name}.${l}.titel fehlt`);
    if (course.skript?.[name]) err(`course.yml: ${name} steht in skript und in werke`);
    if (!SICHTBARKEIT.includes(w.sichtbar)) err(`course.yml: werke.${name}.sichtbar muss ${SICHTBARKEIT.join(', ')} sein`);
    if (w.sichtbar === 'verlinkt' && !/^https:\/\/\S+$/.test(w.url ?? '')) err(`course.yml: werke.${name}: sichtbar: verlinkt braucht url (https)`);
    if (w.art != null && w.art !== 'wikipedia') err(`course.yml: werke.${name}.art muss wikipedia sein (oder fehlen, dann ist es ein PDF-Werk)`);
    if (w.art === 'wikipedia' && !/^https:\/\/[a-z-]+\.wikipedia\.org\/?$/.test(w.url ?? '')) err(`course.yml: werke.${name}: art wikipedia braucht url wie https://de.wikipedia.org`);
    if (w.art !== 'wikipedia' && w.sichtbar === 'verlinkt' && Object.values(werke[name]?.stellen ?? {}).some((x) => !x.pdfseite)) err(`werke/${name}.json: Fundstellen ohne pdfseite, tools/werkstellen.mjs neu laufen lassen`);
  }
  for (const ch of course.chapters ?? []) {
    const werk = werkVon(course, ch);
    if (!werk) continue;
    for (const l of langs) if (!course.werke[werk].kapitel[ch][l]) err(`course.yml: werke.${werk}.kapitel.${ch}.${l} fehlt (Kapiteltitel)`);
    if (ch.includes('/')) err(`course.yml: ${ch}: Kapitel aus einem Werk ohne Präfix (werke.${werk}.kapitel)`);
    if (anchors[ch]) err(`course.yml: ${ch} ist ein Kapitel des Skripts und steht in werke.${werk}.kapitel`);
    const andere = Object.keys(course.werke).filter((w) => w !== werk && course.werke[w]?.kapitel?.[ch]);
    if (andere.length) err(`course.yml: ${ch} steht in mehreren Werken (${werk}, ${andere.join(', ')})`);
  }
  for (const [name, w] of Object.entries(course.werke ?? {})) {
    for (const ch of Object.keys(w?.kapitel ?? {})) if (!chapterIndex.has(ch)) err(`course.yml: werke.${name}.kapitel.${ch} steht nicht in chapters`);
  }
  // Fundstelle in einem Werk: Abschnittstitel und optional ein Stichwort, aufgelöst in werke/<werk>.json.
  const pruefeQuelle = (x, ch, where, pflicht) => {
    const werk = werkVon(course, ch);
    if (!werk) { if (x.quelle) err(`${where}: quelle gibt es nur in Kapiteln aus einem Werk (werke in course.yml)`); return; }
    if (x.anchor) err(`${where}: anchor gibt es in Kapiteln aus ${werk} nicht, die Fundstelle steht in quelle`);
    if (!x.quelle) { if (pflicht) err(`${where}: quelle fehlt (Abschnitt im Werk ${werk})`); return; }
    if (istWiki(course, werk)) {
      if (typeof x.quelle.artikel !== 'string' || !x.quelle.artikel.trim()) err(`${where}: quelle.artikel fehlt (Wikipedia-Artikel)`);
      if (x.quelle.abschnitt != null && (typeof x.quelle.abschnitt !== 'string' || !x.quelle.abschnitt.trim())) err(`${where}: quelle.abschnitt ist leer`);
      for (const k of Object.keys(x.quelle)) if (!['artikel', 'abschnitt'].includes(k)) err(`${where}: quelle.${k} gibt es bei Wikipedia nicht (artikel, abschnitt)`);
      return;
    }
    if (typeof x.quelle.abschnitt !== 'string' || !x.quelle.abschnitt) { err(`${where}: quelle.abschnitt fehlt`); return; }
    if (!werke[werk]) { err(`${where}: werke/${werk}.json fehlt: node tools/werkstellen.mjs <kurs> ${werk} <pdf>`); return; }
    if (!werke[werk].stellen?.[stellenSchluessel(x.quelle)]) err(`${where}: Fundstelle „${x.quelle.abschnitt}“${x.quelle.stichwort ? ` / „${x.quelle.stichwort}“` : ''} nicht aufgelöst: node tools/werkstellen.mjs <kurs> ${werk} <pdf>`);
  };

  for (const lv of course.levels ?? []) {
    needText(lv, ['label', 'blurb'], `Level ${lv.id}`);
    for (const s of lv.scope) if (!s.endsWith('/*') && !chapterIndex.has(s)) err(`Level ${lv.id}: Kapitel ${s} steht nicht in chapters`);
  }

  // Pflicht, seit die Inselwelt die Karte der Inhalte ist (1.5.0)
  if (course.karte == null) err('course.yml: karte fehlt (Kontinente, Inseln, Wahrzeichen; docs/CONTENT_FORMAT.md)');
  else pruefeKarte(course.karte, chapterIndex, needText, err);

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
    pruefeQuelle(c, c.chapter, where, true);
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
    pruefeQuelle(q, q.chapter, where, false);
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
      // Mengenklammern zählen mit: $\{4\}$ und $4$ sind verschieden, plain() wirft geschweifte Klammern sonst weg.
      const norm = t.options.map((o) => plain(String(o).replace(/\\\{/g, '⦃').replace(/\\\}/g, '⦄')).toLowerCase());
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

// Wissenskarte (course.karte, DEVELOPMENT_PLAN §3.4): jedes Kapitel in genau einer Insel, jede Insel in genau
// einem Kontinent, Titel je Sprache, `richtung` als Winkelbereich, je Kapitel ein Wahrzeichen mit eindeutiger Kennung und
// Motivbeschreibung je Sprache. Ob ein verstecktes Werk in Titeln auftaucht, prüft der Bau am Ende gegen dist.
function pruefeKarte(karte, chapterIndex, needText, err) {
  const kontinente = karte.kontinente ?? [];
  if (!Array.isArray(kontinente) || !kontinente.length) { err('course.yml: karte.kontinente fehlt'); return; }
  const ids = new Set(), inselVon = new Map();
  for (const K of kontinente) {
    const wo = `course.yml: karte, Kontinent ${K.id}`;
    if (!ID.test(K.id ?? '')) err(`${wo}: id nicht kebab-case`);
    if (ids.has(K.id)) err(`${wo}: id doppelt`); ids.add(K.id);
    needText(K, ['titel'], wo);
    if (K.richtung != null) {
      const [lo, hi] = Array.isArray(K.richtung) ? K.richtung : [];
      if (K.richtung.length !== 2 || ![lo, hi].every((v) => Number.isFinite(v) && v >= -90 && v <= 180) || lo > hi) err(`${wo}: richtung muss [von, bis] in Grad sein (−90 bis 180, von ≤ bis)`);
    }
    if (!K.inseln?.length) err(`${wo}: keine Inseln`);
    for (const I of K.inseln ?? []) {
      const wi = `course.yml: karte, Insel ${I.id}`;
      if (!ID.test(I.id ?? '')) err(`${wi}: id nicht kebab-case`);
      if (ids.has(I.id)) err(`${wi}: id doppelt`); ids.add(I.id);
      needText(I, ['titel'], wi);
      if (!I.kapitel?.length) err(`${wi}: keine Kapitel`);
      for (const ch of I.kapitel ?? []) {
        if (!chapterIndex.has(ch)) err(`${wi}: Kapitel ${ch} steht nicht in chapters`);
        if (inselVon.has(ch)) err(`${wi}: Kapitel ${ch} steht schon in Insel ${inselVon.get(ch)}`);
        inselVon.set(ch, I.id);
      }
    }
  }
  for (const ch of chapterIndex.keys()) if (!inselVon.has(ch)) err(`course.yml: karte: Kapitel ${ch} liegt auf keiner Insel`);
  const kennungen = new Map();
  for (const ch of chapterIndex.keys()) {
    const W = karte.wahrzeichen?.[ch], wo = `course.yml: karte.wahrzeichen.${ch}`;
    if (!W) { err(`${wo} fehlt`); continue; }
    if (!ID.test(W.kennung ?? '')) err(`${wo}: kennung nicht kebab-case`);
    else if (kennungen.has(W.kennung)) err(`${wo}: kennung ${W.kennung} auch bei ${kennungen.get(W.kennung)}`);
    else kennungen.set(W.kennung, ch);
    needText(W, ['motiv'], wo);
  }
  for (const ch of Object.keys(karte.wahrzeichen ?? {})) if (!chapterIndex.has(ch)) err(`course.yml: karte.wahrzeichen.${ch}: Kapitel steht nicht in chapters`);
}
