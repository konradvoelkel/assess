// Der Chat. Lädt data.<lang>.json des Kurses, lässt die Engine die Fragen wählen und zeigt sie als
// Gespräch. Inhalte sind beim Bauen fertig gerendertes HTML (tools/render.mjs); alles, was aus
// i18n.js kommt, geht als Text ins DOM. Den Fortschritt über Runden führt fortschritt.js.
import { Session, seededRng, shuffle } from './engine.js';
import { Fortschritt, today } from './fortschritt.js';
import { t } from './i18n.js';

const body = document.body;
const lang = body.dataset.lang;
const log = document.getElementById('log');
const choices = document.getElementById('choices');
const progress = document.getElementById('progress');
const evaluateBtn = document.getElementById('evaluate');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));

let data;
let fortschritt;
let session = null;
let rng;
let finished = false;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function scrollTo(node) {
  node.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

// Nach unten, wenn eine neue Nachricht ohne eigene Ausrichtung kommt (Begrüßung, Levelwahl).
function scrollEnd() {
  const sc = document.getElementById('scroller');
  sc.scrollTo({ top: sc.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' });
}

// Eine Sprechblase. content: Text (String) oder ein fertiger Knoten.
function say(content, { who = 'bot', cls = '' } = {}) {
  const msg = el('div', `msg ${who} ${cls}`.trim());
  const bubble = el('div', 'bubble');
  if (typeof content === 'string') bubble.append(el('p', null, content));
  else bubble.append(content);
  msg.append(bubble);
  log.append(msg);
  return msg;
}

function html(markup, cls) {
  const d = el('div', cls);
  d.innerHTML = markup; // nur Inhalte aus dem Bau, nie Eingaben
  return d;
}

// Antwortknöpfe unten. options: [{ node | label, onPick }]
function offer(options) {
  choices.replaceChildren();
  options.forEach((o, i) => {
    const b = el('button', 'choice');
    b.type = 'button';
    const key = el('span', 'key', String(i + 1));
    key.setAttribute('aria-hidden', 'true');
    const label = o.node ?? el('span', 'label', o.label);
    b.append(key, label);
    b.addEventListener('click', () => { choices.replaceChildren(); o.onPick(); });
    choices.append(b);
  });
  choices.querySelector('button')?.focus({ preventScroll: true });
  scrollEnd();
}

document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const n = Number(e.key);
  const btn = n >= 1 ? choices.querySelectorAll('button.choice')[n - 1] : null;
  if (btn) { e.preventDefault(); btn.click(); }
});

const conceptById = () => new Map(data.concepts.map((c) => [c.id, c]));
let concepts;

// label ist gerendertes HTML aus dem Bau.
function skriptLink(url, label) {
  const a = el('a', 'skript', `${t(lang, 'inSkript')}: `);
  a.append(html(label, 'inline'));
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

function chooseLevel() {
  say(t(lang, 'pickLevel'));
  levelMenu();
}

function levelMenu() {
  offer([
    ...data.levels.map((lv) => {
      const node = el('span', 'label');
      node.append(el('strong', null, lv.label), el('small', null, lv.blurb));
      return { node, onPick: () => startLevel(lv) };
    }),
    { label: t(lang, 'loadFile'), onPick: () => loadFile(levelMenu) },
    ...(fortschritt.saving ? [{ label: t(lang, 'forget'), onPick: () => forget(levelMenu) }] : []),
  ]);
}

// Fortschritt: merken, als Datei sichern, aus Datei laden, löschen. back bietet danach wieder das Menü an,
// aus dem die Wahl kam.
function remember(back) {
  say(t(lang, 'remember'), { who: 'user' });
  say(t(lang, fortschritt.enable() ? 'remembered' : 'rememberFailed'));
  back();
}

function exportFile(back) {
  say(t(lang, 'exportFile'), { who: 'user' });
  const url = URL.createObjectURL(new Blob([fortschritt.serialize()], { type: 'application/json' }));
  const a = el('a');
  a.href = url;
  a.download = `assess-${data.course.id}-fortschritt-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  say(t(lang, 'exported'));
  back();
}

const fileInput = el('input');
fileInput.type = 'file';
fileInput.accept = '.json,application/json';
fileInput.hidden = true;
document.body.append(fileInput);
let afterFile = null;

// Muss im Klick laufen: Den Dateidialog öffnet der Browser nur auf eine Nutzeraktion hin. Das Menü kommt
// sofort zurück, denn ein abgebrochener Dialog meldet sich nicht in jedem Browser.
function loadFile(back) {
  afterFile = back;
  fileInput.value = '';
  fileInput.click();
  back();
}

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  say(t(lang, 'loadFile'), { who: 'user' });
  const r = file.size > 2 << 20 ? { error: 'format' } : fortschritt.import(await file.text());
  if (r.error) say(t(lang, r.error === 'kurs' ? 'loadWrongCourse' : 'loadWrongFormat'), { cls: 'error' });
  else say(t(lang, 'loaded', { n: r.added }));
  afterFile?.();
});

function forget(back) {
  say(t(lang, 'forget'), { who: 'user' });
  say(t(lang, 'forgetConfirm'));
  offer([
    { label: t(lang, 'forgetYes'), onPick: () => { fortschritt.forget(); say(t(lang, 'forgotten')); back(); } },
    { label: t(lang, 'cancel'), onPick: back },
  ]);
}

async function startLevel(level) {
  say(level.label, { who: 'user' });
  finished = false;
  rng = seededRng(crypto.getRandomValues(new Uint32Array(1))[0]);
  session = new Session(data, level.id, { rng, past: fortschritt.past, today: today() });
  evaluateBtn.hidden = false;
  progress.hidden = false;
  await pause(250);
  say(t(lang, 'start', { max: session.P.maxQuestions }));
  await pause(300);
  ask();
}

function ask() {
  const step = session.next();
  if (!step) {
    if (session.count < session.P.maxQuestions && session.count > 0) say(t(lang, 'noMore'));
    return finish();
  }
  progress.textContent = t(lang, 'questionOf', { n: session.count + 1 });
  const q = step.question;
  const c = concepts.get(q.concept);
  if (step.reason === 'diagnose' && session.history.at(-1)?.reason !== 'diagnose') say(t(lang, 'diagnose'), { cls: 'aside' });
  const wrap = el('div', 'question');
  const meta = el('div', 'meta');
  meta.append(el('span', 'chapter', data.chapters[c.chapter].title));
  const dots = el('span', 'dots', '●'.repeat(q.difficulty) + '○'.repeat(3 - q.difficulty));
  dots.title = t(lang, 'difficulty', { d: q.difficulty });
  dots.setAttribute('aria-label', dots.title);
  meta.append(dots);
  wrap.append(meta, html(q.q, 'q'));
  const msg = say(wrap);
  const order = q.shuffle === false ? q.options.map((_, i) => i) : shuffle(q.options.map((_, i) => i), rng);
  offer(order.map((i) => ({ node: html(q.options[i], 'label'), onPick: () => answer(step, i) })));
  scrollTo(msg); // erst jetzt: Die Antworten nehmen dem Verlauf Höhe weg
}

async function answer(step, chosen) {
  const q = step.question;
  const userMsg = say(html(q.options[chosen], 'label'), { who: 'user' });
  const { correct } = session.answer(q.id, chosen);
  fortschritt.record(q.id, correct);
  userMsg.classList.add(correct ? 'right' : 'wrong');
  await pause(250);
  const fb = el('div', 'feedback');
  if (correct) fb.append(el('p', 'verdict', t(lang, 'correct')));
  else {
    const p = el('p', 'verdict');
    const [before, after] = t(lang, 'wrong', { answer: '\u0000' }).split('\u0000');
    p.append(before, html(q.options[q.correct], 'inline'), after ?? '');
    fb.append(p);
  }
  fb.append(html(q.explain, 'explain'));
  const c = concepts.get(q.concept);
  fb.append(skriptLink(q.url ?? c.url, c.label));
  const fbMsg = say(fb, { cls: correct ? 'right' : 'wrong' });
  scrollTo(userMsg);
  await pause(400);
  if (!finished) ask();
  void fbMsg;
}

function list(rows, { links = false, hint = null } = {}) {
  const ul = el('ul', 'concepts');
  for (const r of rows) {
    const c = concepts.get(r.id);
    const li = el('li');
    if (links) {
      const a = el('a');
      a.append(html(c.label, 'inline'));
      a.href = c.url;
      a.target = '_blank';
      a.rel = 'noopener';
      li.append(a, html(c.summary, 'small'));
    } else {
      li.append(html(c.label, 'inline'));
      if (hint) li.append(el('small', 'tag', r.tested ? t(lang, 'tested') : t(lang, 'inferred')));
    }
    ul.append(li);
  }
  return ul;
}

function section(title, hint, content) {
  const s = el('section');
  const h = el('h3', null, title);
  if (hint) h.append(el('small', null, ` · ${hint}`));
  s.append(h, content);
  return s;
}

function finish() {
  if (finished || !session) return;
  finished = true;
  choices.replaceChildren();
  evaluateBtn.hidden = true;
  progress.hidden = true;
  const s = session.summary();
  const box = el('div', 'summary');
  box.append(el('h2', null, t(lang, 'summaryTitle')));
  if (!s.answered) box.append(el('p', null, t(lang, 'summaryNone')));
  else {
    box.append(el('p', 'score', t(lang, 'summaryScore', { c: s.correct, n: s.answered })));
    if (s.past) box.append(el('p', 'past', t(lang, 'summaryPast', { n: s.past })));
    const mastered = s.rows.filter((r) => r.inScope && r.status === 'mastered');
    if (mastered.length) box.append(section(t(lang, 'mastered'), t(lang, 'masteredHint'), list(mastered, { hint: true })));
    const likely = s.rows.filter((r) => r.inScope && r.status === 'likely');
    if (likely.length) box.append(section(t(lang, 'likely'), t(lang, 'likelyHint'), list(likely, { hint: true })));
    if (s.gaps.length) box.append(section(t(lang, 'gaps'), t(lang, 'gapsHint'), list(s.gaps, { links: true })));
    if (s.next.length) box.append(section(t(lang, 'next'), t(lang, 'nextHint'), list(s.next.slice(0, 5), { links: true })));
    box.append(section(t(lang, 'chapters'), null, chapterBars(s)));
  }
  const msg = say(box, { cls: 'wide' });
  roundMenu();
  scrollTo(msg);
}

function roundMenu() {
  const has = fortschritt.log.length > 0;
  offer([
    { label: t(lang, 'again'), onPick: () => startLevel(session.level) },
    { label: t(lang, 'otherLevel'), onPick: chooseLevel },
    ...(has && !fortschritt.saving ? [{ label: t(lang, 'remember'), onPick: () => remember(roundMenu) }] : []),
    ...(has ? [{ label: t(lang, 'exportFile'), onPick: () => exportFile(roundMenu) }] : []),
    ...(fortschritt.saving ? [{ label: t(lang, 'forget'), onPick: () => forget(roundMenu) }] : []),
  ]);
}

function chapterBars(s) {
  const by = new Map();
  for (const r of s.rows) {
    if (!r.inScope) continue;
    const ch = concepts.get(r.id).chapter;
    const e = by.get(ch) ?? { m: 0, l: 0, g: 0, n: 0 };
    e.n++;
    if (r.status === 'mastered') e.m++;
    if (r.status === 'likely') e.l++;
    if (r.status === 'gap') e.g++;
    by.set(ch, e);
  }
  const ul = el('ul', 'bars');
  for (const [ch, e] of by) {
    if (!e.m && !e.l && !e.g) continue; // nur Kapitel, über die die Runde etwas weiß
    const li = el('li');
    const label = t(lang, 'chapterRow', { label: data.chapters[ch].title, m: e.m, n: e.n });
    li.append(el('span', 'name', label));
    const bar = el('span', 'meter');
    bar.setAttribute('aria-hidden', 'true');
    const m = el('span', 'm');
    m.style.width = `${(100 * e.m) / e.n}%`;
    const g = el('span', 'g');
    g.style.width = `${(100 * e.g) / e.n}%`;
    const l = el('span', 'l');
    l.style.width = `${(100 * e.l) / e.n}%`;
    bar.append(m, l, g);
    li.append(bar);
    ul.append(li);
  }
  return ul;
}

evaluateBtn.addEventListener('click', () => finish());

async function main() {
  evaluateBtn.textContent = t(lang, 'evaluate');
  try {
    const res = await fetch(`data.${lang}.json`);
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch {
    say(t(lang, 'loadError'), { cls: 'error' });
    return;
  }
  concepts = conceptById();
  fortschritt = new Fortschritt(data.course.id);
  document.documentElement.style.setProperty('--h', data.course.hue);
  const counts = data.questions.map((q) => q.options.length);
  say(t(lang, 'hello', { course: data.course.title, min: Math.min(...counts), max: Math.max(...counts) }));
  if (fortschritt.saving && fortschritt.log.length) {
    const date = new Date(fortschritt.lastDay * 86400000).toLocaleDateString(lang, { timeZone: 'UTC' });
    say(t(lang, 'welcomeBack', { n: fortschritt.log.length, date }));
  }
  await pause(300);
  chooseLevel();
}

main();
