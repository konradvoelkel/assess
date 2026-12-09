// Der Chat. Lädt data.<lang>.json des Kurses, lässt die Engine die Fragen wählen und zeigt sie als
// Gespräch. Inhalte sind beim Bauen fertig gerendertes HTML (tools/render.mjs); alles, was aus
// i18n.js kommt, geht als Text ins DOM. Den Fortschritt über Runden führt fortschritt.js.
import { Session, seededRng, shuffle, PARAMS, levelStand, ungestellt } from './engine.js';
import { Fortschritt, today } from './fortschritt.js';
import { t } from './i18n.js';

// Das KaTeX-Stylesheet blockiert sonst die erste Darstellung, obwohl die erste Formel erst mit der ersten
// Frage kommt (auf der Kursseite nach der Wahl des Levels). Steht es nicht schon im Kopf (Kapitelseiten,
// die sofort mit einer Frage beginnen), kommt es jetzt dazu.
// *= statt $=: Der Link im Kopf trägt ?v=<Hash> (tools/versionen.mjs). Die Version dieses Moduls geht an den nachgeladenen Link mit.
if (!document.querySelector('link[href*="katex/katex.min.css"]')) {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  const url = new URL('katex/katex.min.css', import.meta.url);
  url.search = new URL(import.meta.url).search;
  css.href = url.href;
  document.head.append(css);
}

const body = document.body;
const lang = body.dataset.lang;
// Kapitelseite (<kurs>/<kapitel>/): Pfad zurück zum Kursordner und der Kapitel-Schlüssel.
const base = body.dataset.base ?? '';
const chapterKey = body.dataset.chapter ?? null;
const log = document.getElementById('log');
const choices = document.getElementById('choices');
const progress = document.getElementById('progress');
const evaluateBtn = document.getElementById('evaluate');
// Für Screenreader: Der Verlauf ist keine Live-Region (er sagte jede Blase an, auch die eigene Antwort, und
// stritt mit dem Fokus). Was neu zu hören ist, steht im Namen der Antwortgruppe, die den Fokus bekommt;
// nur, was ohne neuen Fokus kommt (Fehler), geht in die Ansage.
const ansage = document.getElementById('ansage');
// Unterkante der Kopfzeile: je Frage der Runde eine Planke (web/style.css, .planks).
const planks = document.getElementById('planks');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));

let data;
let fortschritt;
let session = null;
let rng;
let finished = false;
let current = null; // das zuletzt gewählte Level, auch wenn seine Runde gar nicht erst begann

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

// Eine Sprechblase, noch nicht im Verlauf. content: Text (String) oder ein fertiger Knoten.
function bubble(content, { who = 'bot', cls = '' } = {}) {
  const msg = el('div', `msg ${who} ${cls}`.trim());
  const b = el('div', 'bubble');
  if (typeof content === 'string') b.append(el('p', null, content));
  else b.append(content);
  msg.append(b);
  return msg;
}

function say(content, opts) {
  const msg = bubble(content, opts);
  log.append(msg);
  if (opts?.cls === 'error' && ansage) ansage.textContent = msg.textContent;
  return msg;
}

let nextId = 0;
const idOf = (node) => node.id || (node.id = `n${++nextId}`);

// Passt alles von first bis last in den sichtbaren Verlauf? Gemessen wird, nachdem die Antwortknöpfe
// stehen, denn sie nehmen dem Verlauf Höhe weg.
function fits(first, last) {
  const sc = document.getElementById('scroller');
  const pad = 2 * parseFloat(getComputedStyle(document.documentElement).fontSize); // Ränder oben und unten
  return last.getBoundingClientRect().bottom - first.getBoundingClientRect().top + pad <= sc.clientHeight;
}

function html(markup, cls) {
  const d = el('div', cls);
  d.innerHTML = markup; // nur Inhalte aus dem Bau, nie Eingaben
  return d;
}

// Antwortknöpfe unten. options: [{ node | label, onPick }]. label: was die Gruppe benennt und ein
// Screenreader beim Fokus vorliest (Frage, Urteil, Überschrift); sonst die letzte Blase von assess.
function offer(options, { label } = {}) {
  choices.replaceChildren();
  const named = (label ?? [[...log.querySelectorAll('.msg.bot .bubble')].at(-1)]).filter(Boolean);
  if (named.length) choices.setAttribute('aria-labelledby', named.map(idOf).join(' '));
  else choices.removeAttribute('aria-labelledby');
  options.forEach((o, i) => {
    const b = el('button', 'choice');
    b.type = 'button';
    const key = el('span', 'key', String(i + 1));
    key.setAttribute('aria-hidden', 'true');
    const label = o.node ?? el('span', 'label', o.label);
    b.append(key, label);
    // Chrome nimmt MathML nicht in einen Namen aus dem Inhalt auf, wohl aber über aria-labelledby: ohne das
    // waren 1143 Antwortknöpfe aus reiner Formel namenlos.
    b.setAttribute('aria-labelledby', idOf(label));
    // Der Fokus bleibt in der Gruppe, solange die nächsten Knöpfe noch nicht stehen (sonst fiele er auf body).
    b.addEventListener('click', () => { choices.focus({ preventScroll: true }); choices.replaceChildren(); o.onPick(); });
    choices.append(b);
  });
  choices.querySelector('button')?.focus({ preventScroll: true });
  scrollEnd();
}

// Ziffern wählen eine Antwort, aber nur, wenn der Fokus bei den Antworten (oder nirgends) ist: Ein
// Kürzel aus einer Taste darf nicht überall feuern (WCAG 2.1.4), etwa beim Diktieren oder in einem Link.
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (!choices.contains(document.activeElement) && document.activeElement !== document.body) return;
  const n = Number(e.key);
  const btn = n >= 1 ? choices.querySelectorAll('button.choice')[n - 1] : null;
  if (btn) { e.preventDefault(); btn.click(); }
});

const conceptById = () => new Map(data.concepts.map((c) => [c.id, c]));
let concepts;

// label ist gerendertes HTML aus dem Bau.
// Link ins Skript; bei Kapiteln aus einem Werk ohne HTML-Fassung die Fundstelle, als Link nur bei `sichtbar: verlinkt`.
// Ist das Werk versteckt, gibt es weder Link noch Fundstelle: null.
function skriptLink(url, label, quelle) {
  if (!url && !quelle) return null;
  if (quelle && !url) return el('p', 'skript quelle', `${t(lang, 'nachlesen')}: ${quelle}`);
  const a = el('a', quelle ? 'skript quelle' : 'skript', quelle ? `${t(lang, 'nachlesen')}: ${quelle}` : `${t(lang, 'inSkript')}: `);
  if (!quelle) a.append(html(label, 'inline'));
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

// Das kleine ? an Frage und Rückmeldung: eine vorbereitete E-Mail (mailto), die Seite sendet nichts
// (texte/datenschutz.md, „Probleme melden“). part: 'Question' | 'Feedback'.
function reportLink(q, part) {
  const m = data.course.melden;
  if (!m) return null;
  const vars = { id: q.id, short: data.course.short, team: m.team };
  const a = el('a', 'report', '?');
  a.href = `mailto:${m.an}?subject=${encodeURIComponent(t(lang, `reportSubject${part}`, vars))}&body=${encodeURIComponent(t(lang, `reportBody${part}`, vars))}`;
  a.title = t(lang, 'report');
  a.setAttribute('aria-label', t(lang, `reportLabel${part}`, { id: q.id }));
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

// fresh: frühere Antworten zählen in dieser Runde nicht (gemerkt wird trotzdem), für „von vorn“.
// practice: nur Fragen, die noch nie gestellt wurden, auch zu dem, was schon sitzt („Weiter üben“).
async function startLevel(level, { quiet = false, fresh = false, practice = false } = {}) {
  if (!quiet) say(fresh ? t(lang, 'againFresh') : practice ? t(lang, 'practice', { k: ungestellt(data, level.id, fortschritt.past) }) : level.label, { who: 'user' });
  current = level;
  for (const ch of kapitelDerFragen(level.scope)) ladeKapitel(ch).catch(() => {});   // vorladen; ask() wartet, falls nötig
  rng = seededRng(crypto.getRandomValues(new Uint32Array(1))[0]);
  const s = new Session(data, level.id, { rng, params: level.params, past: fresh ? [] : fortschritt.past, today: today(), practice });
  // Hat eine Runde nach den bisherigen Antworten nichts zu fragen, beginnt sie gar nicht erst.
  if (!s.next()) {
    await pause(250);
    say(doneText(level));
    roundMenu();
    return;
  }
  finished = false;
  session = s;
  evaluateBtn.hidden = false;
  progress.hidden = false;
  planks.replaceChildren(...Array.from({ length: session.P.maxQuestions }, () => el('span')));
  planks.hidden = false;
  await pause(250);
  say(t(lang, practice ? 'startPractice' : level.chapter ? 'startChapter' : 'start', { max: session.P.maxQuestions }));
  await pause(300);
  ask();
}

// Die Frage als Sprechblase (davor gegebenenfalls die Hinweiszeile der Diagnose) und ihre Antwortknöpfe,
// noch nicht im Verlauf.
function questionView(step) {
  const q = step.question;
  const c = concepts.get(q.concept);
  const nodes = [];
  // Eine Hinweiszeile, wenn die Runde absteigt: nach einem Fehler (Diagnose) oder weil im Level gerade alles an
  // einer Grundlage darunter hängt (Unterbau).
  for (const reason of ['diagnose', 'foundation']) {
    if (step.reason === reason && session.history.at(-1)?.reason !== reason) nodes.push(bubble(t(lang, reason), { cls: 'aside' }));
  }
  const wrap = el('div', 'question');
  const meta = el('div', 'meta');
  meta.append(el('span', 'chapter', data.chapters[c.chapter].title));
  const dots = el('span', 'dots', '●'.repeat(q.difficulty) + '○'.repeat(3 - q.difficulty));
  dots.title = t(lang, 'difficulty', { d: q.difficulty });
  dots.setAttribute('role', 'img');
  dots.setAttribute('aria-label', dots.title);
  const side = el('span', 'side');
  side.append(dots);
  const rq = reportLink(q, 'Question');
  if (rq) side.append(rq);
  meta.append(side);
  wrap.append(meta);
  // Eine nackte Aussage liest sich im Chat wie eine Mitteilung; die Einleitung macht sie zur Frage.
  const label = [];
  if (q.type === 'aussage') label.push(el('p', 'lead', t(lang, 'aussageLead')));
  label.push(html(q.q, 'q'));
  wrap.append(...label);
  const msg = bubble(wrap);
  nodes.push(msg);
  const order = q.shuffle === false ? q.options.map((_, i) => i) : shuffle(q.options.map((_, i) => i), rng);
  const options = order.map((i) => ({ node: html(q.options[i], 'label'), onPick: () => answer(step, i) }));
  return { nodes, msg, options, label };
}

// Stellt die nächste Frage. keep ist die Rückmeldung zur Frage davor: Passen sie und die neue Frage nicht
// zusammen in den Verlauf, bleibt die Rückmeldung stehen und die Frage kommt erst auf „Weiter“. So steht
// „Richtig.“ nie oberhalb des sichtbaren Bereichs (nach einer falschen Antwort kommt immer „Weiter“).
// Die Texte der Fragen liegen je Kapitel in fragen/<kapitel>.<lang>.json (Index und Texte getrennt: alles in einer Datei
// waren 8 MB). Eine Runde lädt die Kapitel ihres Levels gleich zu Beginn parallel; eine Diagnose, die in ein anderes
// Kapitel absteigt, holt dessen Datei vor der Frage.
const kapitelTexte = new Map();
function ladeKapitel(ch) {
  if (!kapitelTexte.has(ch)) {
    kapitelTexte.set(ch, fetch(`${base}fragen/${ch.replaceAll('/', '__')}.${lang}.json`)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((texte) => { for (const q of data.questions) if (texte[q.id]) Object.assign(q, texte[q.id]); })
      .catch((e) => { kapitelTexte.delete(ch); throw e; }));
  }
  return kapitelTexte.get(ch);
}
const kapitelDerFragen = (scope) => [...new Set([...scope].map((id) => concepts.get(id)?.chapter).filter(Boolean))];
const anzahlAntworten = (q) => q.options?.length ?? q.n;

async function ask({ keep = null } = {}) {
  const step = session.next();
  if (!step) {
    if (session.count < session.P.maxQuestions && session.count > 0) say(t(lang, noMoreKey()));
    return finish();
  }
  if (step.question.q == null) {
    try { await ladeKapitel(concepts.get(step.question.concept).chapter); } catch { say(t(lang, 'loadError'), { cls: 'error' }); return; }
  }
  const view = questionView(step);
  const verdict = keep?.querySelector('.verdict');
  const show = (label) => {
    progress.textContent = t(lang, 'questionOf', { n: session.count + 1 });
    planks.children[session.count]?.classList.add('cur');
    log.append(...view.nodes);
    offer(view.options, { label });
  };
  // Nach „Richtig.“ geht es ohne Klick weiter; das Urteil steht dann vor der Frage im Namen der Gruppe.
  show([verdict, ...view.label]);
  if (keep && !fits(keep, view.msg)) {
    for (const n of view.nodes) n.remove();
    progress.textContent = t(lang, 'questionOf', { n: session.count });
    offer([{ label: t(lang, 'continue'), onPick: () => { show(view.label); scrollTo(view.msg); } }], { label: [verdict] });
    scrollTo(keep);
    return;
  }
  scrollTo(keep ?? view.msg); // erst jetzt: Die Antworten nehmen dem Verlauf Höhe weg
}

async function answer(step, chosen) {
  const q = step.question;
  const userMsg = say(html(q.options[chosen], 'label'), { who: 'user' });
  const { correct } = session.answer(q.id, chosen);
  fortschritt.record(q.id, correct);
  userMsg.classList.add(correct ? 'right' : 'wrong');
  const plank = planks.children[session.count - 1];
  plank?.classList.remove('cur');
  plank?.classList.add(correct ? 'r' : 'w');
  await pause(250);
  const fb = el('div', 'feedback');
  const verdict = el('p', 'verdict');
  if (correct) verdict.textContent = t(lang, 'correct');
  else {
    const [before, after] = t(lang, 'wrong', { answer: '\u0000' }).split('\u0000');
    verdict.append(before, html(q.options[q.correct], 'inline'), after ?? '');
  }
  fb.append(verdict);
  fb.append(html(q.explain, 'explain'));
  const c = concepts.get(q.concept);
  const foot = el('div', 'foot');
  const link = skriptLink(q.url ?? c.url, c.label, q.quelle ?? c.quelle);
  if (link) foot.append(link);
  const rf = reportLink(q, 'Feedback');
  if (rf) foot.append(rf);
  fb.append(foot);
  const fbMsg = say(fb, { cls: correct ? 'right' : 'wrong' });
  // Die Runde endet nicht von selbst in der Auswertung: Sonst schiebt sie die letzte Rückmeldung weg.
  if (!session.next()) {
    const more = session.count < session.P.maxQuestions && say(t(lang, noMoreKey()));
    offer([{ label: t(lang, 'toSummary'), onPick: finish }], { label: [verdict, more && more.querySelector('.bubble')] });
    scrollTo(userMsg);
    return;
  }
  // Nach einer falschen Antwort steht die richtige in der Rückmeldung; die liest man, bevor es weitergeht.
  if (!correct) {
    offer([{ label: t(lang, 'continue'), onPick: () => ask() }], { label: [verdict] });
    scrollTo(userMsg);
    return;
  }
  scrollTo(userMsg);
  await pause(400);
  if (!finished) ask({ keep: fbMsg });
}

const FOLD = 12; // ab so vielen Einträgen ist eine Liste der Auswertung eingeklappt

// links: mit Link ins Skript und Lernziel darunter; tag: mit der Marke „geprüft“ oder „erschlossen“.
function list(rows, { links = false, tag = false } = {}) {
  const ul = el('ul', 'concepts');
  ul.setAttribute('role', 'list'); // list-style: none nimmt Safari sonst die Listensemantik
  for (const r of rows) {
    const c = concepts.get(r.id);
    const li = el('li');
    const mark = tag ? el('small', 'tag', r.tested ? t(lang, 'tested') : t(lang, 'inferred')) : '';
    if (links) {
      // Ohne Link (Werk ohne HTML-Fassung) steht der Name als Text, die Fundstelle unter dem Lernziel.
      const a = el(c.url ? 'a' : 'strong');
      a.append(html(c.label, 'inline'));
      if (c.url) {
        a.href = c.url;
        a.target = '_blank';
        a.rel = 'noopener';
      }
      const goal = html(c.summary, 'small');
      if (c.quelle) goal.append(el('span', 'quelle', ` (${c.quelle})`));
      goal.prepend(el('span', 'goal', `${t(lang, 'goal')} `));
      li.append(a, mark, goal);
    } else {
      li.append(html(c.label, 'inline'), mark);
    }
    ul.append(li);
  }
  return ul;
}

// fold: eingeklappt, der Titel klappt auf. content ist ein Element oder, für eingeklappte Listen, eine
// Funktion, die es baut: Dann entsteht die Liste erst beim ersten Aufklappen (bis zu gut 150 Konzepte mit
// Formeln, die sonst niemand ansieht). Die Suche im Browser findet sie erst danach.
function section(title, hint, content, { fold = false } = {}) {
  const h = el('h3', null, title);
  if (hint) h.append(el('small', null, ` · ${hint}`));
  const bau = () => (typeof content === 'function' ? content() : content);
  if (!fold) {
    const s = el('section');
    s.append(h, bau());
    return s;
  }
  const d = el('details');
  const sum = el('summary');
  sum.append(h);
  d.append(sum);
  d.addEventListener('toggle', () => { if (d.open && d.lastElementChild === sum) d.append(bau()); });
  const s = el('section');
  s.append(d);
  return s;
}

function finish() {
  if (finished || !session) return;
  finished = true;
  choices.replaceChildren();
  evaluateBtn.hidden = true;
  progress.hidden = true;
  planks.querySelector('.cur')?.classList.remove('cur'); // die Planken der Runde bleiben stehen
  const s = session.summary();
  const box = el('div', 'summary');
  const label = [el('h2', null, t(lang, 'summaryTitle')), el('p', s.answered ? 'score' : null, s.answered ? t(lang, 'summaryScore', { c: s.correct, n: s.answered }) : t(lang, 'summaryNone'))];
  box.append(...label);
  if (s.answered) {
    if (s.past) box.append(el('p', 'past', t(lang, 'summaryPast', { n: s.past })));
    // Zuerst, was die Runde ergeben hat und wo es etwas zu tun gibt; jedes Konzept steht nur einmal da.
    const shown = new Set();
    const fresh = (rows) => rows.filter((r) => !shown.has(r.id) && shown.add(r.id));
    const wrong = fresh(s.wrong);
    if (wrong.length) box.append(section(t(lang, 'wrongList'), t(lang, 'wrongListHint'), list(wrong, { links: true })));
    const gaps = fresh(s.gaps);
    if (gaps.length) box.append(section(t(lang, 'gaps'), t(lang, 'gapsHint'), list(gaps, { links: true, tag: true })));
    const next = fresh(s.next.filter((r) => !shown.has(r.id)).slice(0, 5));
    if (next.length) box.append(section(t(lang, 'next'), t(lang, 'nextHint'), list(next, { links: true })));
    const mastered = s.rows.filter((r) => r.inScope && r.status === 'mastered');
    // Lange Listen sind eingeklappt: Die Auswertung war sonst auf dem Telefon bis zu acht Bildschirme lang.
    if (mastered.length) box.append(section(t(lang, 'mastered'), t(lang, 'masteredHint', { n: mastered.length }), () => list(mastered, { tag: true }), { fold: mastered.length > FOLD }));
    const likely = s.rows.filter((r) => r.inScope && r.status === 'likely');
    if (likely.length) box.append(section(t(lang, 'likely'), t(lang, 'likelyHint', { n: likely.length }), () => list(likely, { tag: true }), { fold: likely.length > FOLD }));
    box.append(section(t(lang, 'chapters'), t(lang, 'chaptersHint'), chapterBars()));
  }
  box.append(kartenTipp());
  const msg = say(box, { cls: 'wide' });
  const ende = lage(current).stand !== 'offen' && say(doneText(current));
  roundMenu({ label: [...label, ende && ende.querySelector('.bubble')] });
  scrollTo(msg);
}

// Tipp am Ende der Auswertung: die Karte der Inhalte zeigt den Fortschritt, wenn er gemerkt wird. Neuer Tab, damit
// der Verlauf hier stehen bleibt (wie die Links ins Skript).
function kartenTipp() {
  const gemerkt = fortschritt.saving;
  const box = el('p', 'karten-tipp');
  const a = el('a', 'knopf', t(lang, gemerkt ? 'mapTippLink' : 'mapTippLinkOhne'));
  a.href = `${base}karte/`;
  a.target = '_blank';
  a.rel = 'noopener';
  box.append(el('span', null, t(lang, gemerkt ? 'mapTippGemerkt' : 'mapTippOhne')), a);
  return box;
}

const noMoreKey = () => (session.practice ? 'noMorePractice' : session.level.chapter ? 'noMoreChapter' : 'noMore');

// Wo ein Level nach allen bisherigen Antworten steht: levelStand (offen, fertig, fest) und wie viele seiner
// Fragen noch nie gestellt wurden. Sitzt alles, heißt das nicht, dass alle Fragen dran waren: Die Einschätzung
// braucht je Konzept nur wenige (bis 1.1.1 hieß es hier fälschlich, es gebe nichts mehr zu fragen).
function lage(level) {
  return {
    stand: levelStand(data, level.id, { params: level.params, past: fortschritt.past, today: today() }),
    neu: ungestellt(data, level.id, fortschritt.past),
  };
}

// Text, wenn eine Runde zur Einschätzung nichts mehr zu fragen hätte, für Level oder Kapitel.
function doneText(level) {
  const { stand, neu } = lage(level);
  const key = stand === 'fest' ? 'doneStuck' : neu ? 'doneAll' : 'doneAllAsked';
  return t(lang, `${key}${level.chapter ? 'Chapter' : ''}`, { k: neu });
}

// Nach einer Runde (und zurück aus Merken, Sichern, Löschen). Hätte eine weitere Runde in diesem Level nichts
// zu fragen, gibt es statt „Noch eine Runde“ das nächste Level und „von vorn“; die Erklärung dazu sagt, wer
// das feststellt (finish, startLevel), nicht dieses Menü.
function roundMenu(opts) {
  const has = fortschritt.log.length > 0;
  const level = current;
  const { stand, neu } = lage(level);
  const offen = stand === 'offen';
  const ueben = stand === 'fertig' && neu > 0;
  const i = data.levels.indexOf(level);
  const naechstes = !level.chapter && data.levels.slice(i + 1).find((lv) => !lv.chapter);
  offer([
    ...(offen ? [{ label: t(lang, 'again'), onPick: () => startLevel(level) }] : []),
    ...(ueben ? [{ label: t(lang, 'practice', { k: neu }), onPick: () => startLevel(level, { practice: true }) }] : []),
    ...(!offen && naechstes ? [{ label: t(lang, 'nextLevel', { level: naechstes.label }), onPick: () => startLevel(naechstes) }] : []),
    { label: t(lang, 'otherLevel'), onPick: chooseLevel },
    // Von vorn wiederholt Fragen; das ist erst sinnvoll, wenn es keine neuen mehr gibt (oder nichts erreichbar ist).
    ...(!offen && !ueben ? [{ label: t(lang, 'againFresh'), onPick: () => startLevel(level, { fresh: true }) }] : []),
    ...(has && !fortschritt.saving ? [{ label: t(lang, 'remember'), onPick: () => remember(roundMenu) }] : []),
    ...(has ? [{ label: t(lang, 'exportFile'), onPick: () => exportFile(roundMenu) }] : []),
    ...(fortschritt.saving ? [{ label: t(lang, 'forget'), onPick: () => forget(roundMenu) }] : []),
  ], opts);
}

// Je Kapitel, was die Runde dort gefragt hat und wie viel davon richtig war. Kapitel ohne Frage fehlen:
// Über sie sagt die Runde nichts, was nicht schon in den Listen darüber steht.
function chapterBars() {
  const by = new Map();
  for (const h of session.history) {
    const ch = concepts.get(h.concept).chapter;
    const e = by.get(ch) ?? { n: 0, c: 0 };
    e.n++;
    if (h.correct) e.c++;
    by.set(ch, e);
  }
  const ul = el('ul', 'bars');
  ul.setAttribute('role', 'list');
  for (const ch of Object.keys(data.chapters)) {
    const e = by.get(ch);
    if (!e) continue;
    const li = el('li');
    li.title = t(lang, 'chapterRow', { label: data.chapters[ch].title, c: e.c, n: e.n });
    li.append(el('span', 'name', data.chapters[ch].title), el('span', 'count', t(lang, 'chapterCount', { c: e.c, n: e.n })));
    const bar = el('span', 'meter');
    bar.setAttribute('aria-hidden', 'true');
    const m = el('span', 'm');
    m.style.width = `${(100 * e.c) / e.n}%`;
    const g = el('span', 'g');
    g.style.width = `${(100 * (e.n - e.c)) / e.n}%`;
    bar.append(m, g);
    li.append(bar);
    ul.append(li);
  }
  return ul;
}

evaluateBtn.addEventListener('click', () => finish());

async function main() {
  evaluateBtn.textContent = t(lang, 'evaluate');
  try {
    const res = await fetch(`${base}data.${lang}.json`);
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch {
    say(t(lang, 'loadError'), { cls: 'error' });
    return;
  }
  concepts = conceptById();
  fortschritt = new Fortschritt(data.course.id);
  document.documentElement.style.setProperty('--h', data.course.hue);
  const chapterLevel = chapterKey && data.chapters[chapterKey] ? levelForChapter(chapterKey) : null;
  const counts = data.questions.map(anzahlAntworten);
  // Kapitel- und Kursseite begrüßen schon im HTML (die Kursseite mit .hallo), damit sie auch ohne Skript
  // etwas sagen und der Text nicht auf die Kursdaten wartet.
  if (!chapterLevel && !log.querySelector('.hallo')) say(t(lang, 'hello', { course: data.course.title, min: Math.min(...counts), max: Math.max(...counts) }));
  if (fortschritt.saving && fortschritt.log.length) {
    const date = new Date(fortschritt.lastDay * 86400000).toLocaleDateString(lang, { timeZone: 'UTC' });
    say(t(lang, 'welcomeBack', { n: fortschritt.log.length, date }));
  }
  await pause(300);
  // Vom Skript aus kommt man mit einem Klick auf „Prüfe mich dazu“: Die Runde beginnt ohne Levelwahl.
  if (chapterLevel) startLevel(chapterLevel, { quiet: true });
  else chooseLevel();
}

// Eine Runde nur über die Konzepte eines Kapitels, die Fragen haben. Wie bei einem Level steigt die
// Diagnose nach Fehlern auch in Voraussetzungen aus anderen Kapiteln ab.
function levelForChapter(ch) {
  const asked = new Set(data.questions.map((q) => q.concept));
  const level = {
    id: `kapitel:${ch}`, chapter: ch, label: data.chapters[ch].title, blurb: t(lang, 'chapterBlurb'),
    scope: data.concepts.filter((c) => c.chapter === ch && asked.has(c.id)).map((c) => c.id),
    params: { maxQuestions: PARAMS.chapterMaxQuestions },
  };
  if (!level.scope.length) return null;
  data.levels.push(level);
  return level;
}

main();
