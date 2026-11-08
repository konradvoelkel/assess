#!/usr/bin/env node
// Baut die statische Seite nach dist/ (oder $ASSESS_OUT). Bricht ab, wenn tools/check.mjs Fehler
// fände. Adresse, Kontakt und der Vorschau-Schalter stehen in site/site.env.
//
//   node tools/build.mjs
//
// dist/
//   index.html               Startseite mit allen Kursen
//   <kurs>/index.html        der Chat, <kurs>/data.<lang>.json seine Daten
//   impressum/ datenschutz/  Rechtstexte aus texte/*.md
//   assets/                  app.js, engine.js, i18n.js, style.css, katex/ (nur CSS und woff2)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCourse, validate, expandScope } from './course.mjs';
import { render } from './render.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.env.ASSESS_OUT ?? join(root, 'dist');

function readEnv(file) {
  const env = {};
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) env[m[1]] = m[2];
  }
  return env;
}
const site = readEnv(join(root, 'site', 'site.env'));
for (const k of ['SITE_ORIGIN', 'SITE_KONTAKT', 'SITE_ANSCHRIFT']) if (!site[k]) throw new Error(`site/site.env: ${k} fehlt`);
const staging = site.STAGING === '1';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fill = (tpl, vars) => tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in vars)) throw new Error(`Vorlage: {{${k}}} ohne Wert`);
  return vars[k];
});
const tpl = (name) => readFileSync(join(root, 'web', name), 'utf8');
const robotsMeta = staging ? '<meta name="robots" content="noindex, nofollow">' : '';
const stagingBanner = staging ? '<div class="staging">Vorschau: Inhalte noch ungeprüft, die Seite kann sich jederzeit ändern.</div>' : '';

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

// Rechtstexte: Überschriften, Absätze, **fett**, [Text](URL). Mehr brauchen sie nicht.
function mdPage(src) {
  const inline = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  return src.trim().split(/\n\s*\n/).map((block) => {
    const h = block.match(/^(#{1,3}) (.*)$/);
    if (h) return `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`;
    return `<p>${block.split('\n').map(inline).join('<br>')}</p>`;
  }).join('\n');
}

function skriptUrl(course, chapter, anchor) {
  const slash = chapter.indexOf('/');
  const prefix = slash < 0 ? '' : chapter.slice(0, slash);
  const slug = slash < 0 ? chapter : chapter.slice(slash + 1);
  const base = course.skript[prefix];
  if (!base) throw new Error(`course.yml: skript.${prefix || '""'} fehlt für ${chapter}`);
  return `${base}${slug}/${anchor ? `#${anchor}` : ''}`;
}

function courseData(loaded, res, lang) {
  const { course, anchors } = loaded;
  const withQuestions = new Set(res.questions.map((q) => q.concept));
  const chapters = {};
  for (const ch of course.chapters) chapters[ch] = { title: anchors[ch]?.title ?? ch, url: skriptUrl(course, ch) };
  return {
    course: { id: course.id, title: course[lang].title, short: course[lang].short, hue: course.hue, lang },
    levels: course.levels.map((lv) => {
      const chs = expandScope(lv.scope, course.chapters);
      return { id: lv.id, label: lv[lang].label, blurb: lv[lang].blurb, scope: res.concepts.filter((c) => chs.has(c.chapter) && withQuestions.has(c.id)).map((c) => c.id) };
    }),
    chapters,
    concepts: res.concepts.map((c) => ({
      id: c.id, chapter: c.chapter, requires: c.requires, label: c[lang].label, summary: c[lang].summary,
      url: skriptUrl(course, c.chapter, c.anchor),
    })),
    questions: res.questions.map((q) => ({
      id: q.id, concept: q.concept, difficulty: q.difficulty, type: q.type, correct: q.correct,
      ...(q.shuffle === false ? { shuffle: false } : {}),
      ...(q.anchor ? { url: skriptUrl(course, q.chapter, q.anchor) } : {}),
      q: render(q[lang].q, q.id),
      options: q[lang].options.map((o, i) => render(o, `${q.id} option ${i}`, { block: false })),
      explain: render(q[lang].explain, `${q.id} explain`),
    })),
  };
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// Assets
for (const f of ['app.js', 'engine.js', 'i18n.js', 'style.css']) cpSync(join(root, 'web', f), join(out, 'assets', f));
const katexDist = join(root, 'node_modules', 'katex', 'dist');
cpSync(join(katexDist, 'katex.min.css'), join(out, 'assets', 'katex', 'katex.min.css'));
for (const f of readdirSync(join(katexDist, 'fonts'))) if (f.endsWith('.woff2')) cpSync(join(katexDist, 'fonts', f), join(out, 'assets', 'katex', 'fonts', f));

const footer = '<footer><a href="{{base}}impressum/">Impressum</a><a href="{{base}}datenschutz/">Datenschutz</a></footer>';
const common = (base) => ({ robots: robotsMeta, staging: stagingBanner, footer: fill(footer, { base }) });

// Kurse
const cards = [];
let failed = false;
for (const name of readdirSync(join(root, 'courses')).sort()) {
  const loaded = loadCourse(join(root, 'courses', name));
  const res = validate(loaded);
  if (res.errors.length) {
    for (const e of res.errors) console.error(`FEHLER ${name}: ${e}`);
    failed = true;
    continue;
  }
  const { course } = loaded;
  const lang = course.languages[0];
  for (const l of course.languages) write(join(out, name, `data.${l}.json`), JSON.stringify(courseData(loaded, res, l)));
  write(join(out, name, 'index.html'), fill(tpl('course.html'), {
    ...common('../'), lang, id: esc(name), short: esc(course[lang].short), title: esc(course[lang].title),
  }));
  cards.push({ name, course, lang, n: res.questions.length });
  console.log(`${name}: ${res.concepts.length} Konzepte, ${res.questions.length} Fragen`);
}
if (failed) { console.error('build.mjs: abgebrochen, erst node tools/check.mjs'); process.exit(1); }

const cardHtml = cards.map(({ name, course, lang }) => `<li><a href="${esc(name)}/"><strong>${esc(course[lang].short)}</strong> ${esc(course[lang].title)}<span>${course.levels.map((l) => esc(l[lang].label)).join(' · ')}</span></a></li>`).join('\n');
write(join(out, 'index.html'), fill(tpl('landing.html'), { ...common(''), cards: cardHtml }));

// Rechtstexte
const legal = { KONTAKT: esc(site.SITE_KONTAKT), ANSCHRIFT: site.SITE_ANSCHRIFT.split('|').map((l) => `<br>${esc(l)}`).join('') };
for (const page of ['impressum', 'datenschutz']) {
  const src = readFileSync(join(root, 'texte', `${page}.md`), 'utf8');
  let bodyHtml = mdPage(src).replace(/__(\w+)__/g, (_, k) => {
    if (!(k in legal)) throw new Error(`texte/${page}.md: __${k}__ unbekannt`);
    return legal[k];
  });
  const title = src.match(/^# (.*)$/m)[1];
  write(join(out, page, 'index.html'), fill(tpl('page.html'), { ...common('../'), title: esc(title), body: bodyHtml }));
}

write(join(out, 'robots.txt'), staging ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n`);
if (!existsSync(join(out, 'index.html'))) throw new Error('kein index.html');
console.log(`build.mjs: ${out}${staging ? ' (Vorschau, noindex)' : ''}`);
