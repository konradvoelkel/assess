#!/usr/bin/env node
// Baut die statische Seite nach dist/ (oder $ASSESS_OUT). Bricht ab, wenn tools/check.mjs Fehler
// fände. Adresse, Kontakt und der Vorschau-Schalter stehen in site/site.env.
//
//   node tools/build.mjs
//
// dist/
//   index.html               Startseite mit allen Kursen
//   <kurs>/index.html        der Chat, <kurs>/data.<lang>.json seine Daten (Graph, Konzepte, Fragen ohne Text),
//   <kurs>/fragen/<kapitel>.<lang>.json die Texte der Fragen je Kapitel (der Chat lädt nur, was er braucht)
//   <kurs>/<kapitel>/        Deep Link je Skriptkapitel mit Fragen: startet gleich eine Runde zu diesem
//                            Kapitel. <kapitel> ist der Slug im Skript (ds/numpy fürs DS-Skript).
//   sitemap.xml              nur ohne Vorschau: Start, Kurse, Kapitelseiten, Karten, Über (nie die Review-Seite)
//   <kurs>/karte/            Karte aller Kapitel und Konzepte, mit Zoom und Verschieben (karte.js)
//   <kurs>/review/           Kapitelgraphen (tools/graphbild.mjs) und alle Fragen mit Lösung. Immer gebaut,
//                            auch nach der Vorschau, aber nirgends verlinkt, nicht in der Sitemap, mit noindex
//                            (Konrad, 2026-11-25); der Bau bricht ab, wenn eine Seite auf sie verlinkt.
//   ueber/ impressum/ datenschutz/  aus texte/*.md
//   assets/                  app.js, engine.js, fortschritt.js, i18n.js, karte.js, stand.js, style.css, karte.css,
//                            review.css, logo.svg, favicon.svg,
//                            katex/ (nur CSS und woff2), og/ (Vorschaubilder aus web/og, tools/vorschaubild.mjs)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCourse, validate, expandScope, werkVon, werkSichtbar, fundstelle, istWiki, wikiUrl } from './course.mjs';
import { render, plain } from './render.mjs';
import { chapterLayout, svg as graphSvg, courseMap, pathD, KARTE } from './graphbild.mjs';
import { karteDaten } from './karte-daten.mjs';
import { alleSymbole, sprite as symbolSprite, manifest as symbolManifest } from './karte-symbole.mjs';
import { t } from '../web/i18n.js';
import { ogHead, pngSize, pruefeOg, pruefeJsonLd, pruefeMeta } from './og.mjs';
import { versioniere, pruefeVersionen } from './versionen.mjs';
import { llmsTxt } from './llms.mjs';
import { verwaist, ohneEinH1, verlinktAuf, nenntIrgendwo } from './links.mjs';
import { PARAMS } from '../web/engine.js';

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
for (const k of ['SITE_ORIGIN', 'SITE_KONTAKT', 'SITE_ANSCHRIFT', 'SITE_AUTOR', 'SITE_AUTOR_URL', 'SITE_AUTOR_ID']) if (!site[k]) throw new Error(`site/site.env: ${k} fehlt`);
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

// Link ins Skript; null für Kapitel aus einem Werk ohne HTML-Fassung (werke in course.yml), dort steht
// statt des Links die Fundstelle als Text.
function skriptUrl(course, chapter, anchor) {
  if (werkVon(course, chapter)) return null;
  const slash = chapter.indexOf('/');
  const prefix = slash < 0 ? '' : chapter.slice(0, slash);
  const slug = slash < 0 ? chapter : chapter.slice(slash + 1);
  const base = course.skript[prefix];
  if (!base) throw new Error(`course.yml: skript.${prefix || '""'} fehlt für ${chapter}`);
  return `${base}${slug}/${anchor ? `#${anchor}` : ''}`;
}

// Titel und Beschreibung einer Kapitelseite in der Länge, die die Suche anzeigt (Titel höchstens 60, Beschreibung höchstens
// 155 Zeichen). Der Titel nimmt die erste Fassung, die passt; ist schon der Kapitelname zu lang, wird er am Wortende gekürzt.
const META_TITEL = 60, META_BESCHREIBUNG = 155;
function kuerzeWort(text, max) {
  if (text.length <= max) return text;
  const k = text.slice(0, max - 1), i = k.lastIndexOf(' ');
  return `${(i > max / 2 ? k.slice(0, i) : k).replace(/[\s,:;–-]+$/, '')}…`;
}
function metaTitel(lang, vars) {
  for (const key of ['chapterTitle', 'chapterTitleKurz', 'chapterTitleMin']) { const x = t(lang, key, vars); if (x.length <= META_TITEL) return x; }
  const rest = t(lang, 'chapterTitleMin', { ...vars, chapter: '' }).length;
  return t(lang, 'chapterTitleMin', { ...vars, chapter: kuerzeWort(vars.chapter, META_TITEL - rest) });
}
function metaBeschreibung(lang, key, vars, themen) {
  const mit = (k) => t(lang, key, { ...vars, themen: k ? t(lang, 'chapterThemen', { themen: themen.slice(0, k).join(', ') }) : '' });
  let text = mit(0);
  if (text.length > META_BESCHREIBUNG) return kuerzeWort(text, META_BESCHREIBUNG);
  for (let k = 1; k <= themen.length && mit(k).length <= META_BESCHREIBUNG; k++) text = mit(k);
  return text;
}

// Graph und Fragen zur Durchsicht, je Kapitel in Buchreihenfolge. Die Seite verrät alle Lösungen: darum
// unverlinkt, ohne Sitemap-Eintrag und mit noindex (in web/review.html fest, unabhängig von STAGING).
function reviewBody(data, res, course) {
  const { chapters, concepts, questions, levels } = data;
  const children = new Map(concepts.map((c) => [c.id, []]));
  for (const c of concepts) for (const r of c.requires) children.get(r).push(c.id);
  const label = new Map(concepts.map((c) => [c.id, c.label]));
  const link = (id) => `<a href="#${id}">${label.get(id)}</a>`;
  const qBy = new Map(concepts.map((c) => [c.id, []]));
  for (const q of questions) qBy.get(q.concept).push(q);
  const inLevel = new Map(concepts.map((c) => [c.id, levels.filter((l) => res.levelScopes[l.id].has(c.id)).map((l) => l.label)]));
  const depth = res.graph.depth;
  const dots = (d) => `<span class="dots" title="Schwierigkeit ${d}">${'●'.repeat(d)}${'○'.repeat(3 - d)}</span>`;
  const chips = (ids) => (ids.length ? ids.map(link).join('') : '<span class="none">—</span>');
  const chId = (ch) => `ch-${esc(ch.replace('/', '-'))}`;
  const used = course.chapters.filter((ch) => concepts.some((c) => c.chapter === ch));
  const nr = new Map(used.map((ch, i) => [ch, i + 1]));
  const text = new Map(res.concepts.map((c) => [c.id, plain(c[course.languages[0]].label)]));
  const kap = (c) => `Kapitel ${nr.get(c.chapter)}: ${esc(chapters[c.chapter].title)}`;
  const card = (b) => {
    const c = b.concept;
    if (b.kind === 'outer') return `<small>Kapitel ${nr.get(c.chapter)}</small><a href="#${esc(c.id)}" title="${kap(c)}">${c.label}</a>`;
    const fremd = (list, cls, pfeil) => list.map((f) => `<a class="${cls}" href="#${esc(f.id)}" title="${kap(f)}">${pfeil} ${f.label}</a>`).join('');
    return `<a class="t" href="#${esc(c.id)}">${c.label}</a>${fremd(b.vor, 'vor', '↑')}${fremd(b.nach, 'nach', '↓')}`;
  };
  const bild = (ch) => {
    const lay = chapterLayout(concepts, ch, { text: (c) => text.get(c.id) });
    return `<figure class="kgraph-wrap" aria-label="Graph des Kapitels ${esc(chapters[ch].title)}">${graphSvg(lay, { id: chId(ch), card })}</figure>`;
  };
  let html = `<h1>${esc(course.de.title)}: Graph und Fragen</h1>`;
  html += '<ul class="tiles">' + [[concepts.length, 'Konzepte'], [questions.length, 'Fragen'], [used.length, 'Kapitel'], [Math.max(...depth.values()), 'Graphtiefe']]
    .map(([n, l]) => `<li><strong>${n}</strong><span>${l}</span></li>`).join('') + '</ul>';
  html += '<p class="stats">Jede Karte nennt, was ein Konzept voraussetzt und was darauf aufbaut; der Chat fragt ein Konzept erst, wenn seine Voraussetzungen sitzen. Die Punkte zeigen die Schwierigkeit, das Häkchen die richtige Antwort.</p>';
  html += '<p class="stats">Über jedem Kapitel steht sein Graph: ein Pfeil führt von der Voraussetzung zu dem Konzept, das sie braucht. Kleine Zeilen in einer Karte nennen Anschlüsse an andere Kapitel, ↑ Voraussetzungen und ↓ Konzepte, die darauf aufbauen; gestrichelt sind fremde Konzepte, an denen mehrere Konzepte des Kapitels hängen.</p>';
  html += '<ol class="toc">' + used.map((ch) => `<li><a href="#${chId(ch)}"><span>${esc(chapters[ch].title)}</span><b>${concepts.filter((c) => c.chapter === ch).length}</b></a></li>`).join('') + '</ol>';
  used.forEach((ch, i) => {
    const cs = concepts.filter((c) => c.chapter === ch);
    html += `<h2 id="${chId(ch)}"><span class="nr">${i + 1}</span><span>${esc(chapters[ch].title)} <small>${esc(ch)} · ${chapters[ch].quelle ? esc(chapters[ch].quelle) : chapters[ch].url ? `<a href="${esc(chapters[ch].url)}">im Skript</a>` : ''}</small></span></h2>`;
    html += bild(ch);
    for (const c of cs) {
      const qs = qBy.get(c.id);
      html += `<section class="concept" id="${esc(c.id)}"><header><h3>${c.label}</h3><span class="depth" title="Tiefe im Graphen">Tiefe ${depth.get(c.id)}</span></header>`;
      html += `<p class="id"><code>${esc(c.id)}</code></p>`;
      html += `<p class="sum">${c.summary} ${c.quelle ? `<small>${c.url ? `<a href="${esc(c.url)}">${esc(c.quelle)}</a>` : esc(c.quelle)}</small>` : c.url ? `<a href="${esc(c.url)}">Skript</a>` : ''}</p>`;
      html += `<dl class="edges"><dt>braucht</dt><dd>${chips(c.requires)}</dd><dt>darauf baut auf</dt><dd>${chips(children.get(c.id))}</dd></dl>`;
      html += `<p class="levels">${inLevel.get(c.id).map((l) => `<span>${esc(l)}</span>`).join('')}</p>`;
      if (!qs.length) html += '<p class="warn">noch keine Fragen</p>';
      else {
        html += `<details><summary>${qs.length} Fragen</summary>`;
        for (const q of qs) {
          html += `<div class="qa"><div class="head"><code>${esc(q.id)}</code><span class="type">${esc(q.type)}</span>${q.group ? `<span class="group" title="Gruppe">${esc(q.group)}</span>` : ''}${dots(q.difficulty)}</div>${q.q}<ol>`;
          html += q.options.map((o, i) => `<li${i === q.correct ? ' class="ok"' : ''}><div class="opt">${o}</div></li>`).join('');
          html += `</ol><div class="ex">${q.explain}</div></div>`;
        }
        html += '</details>';
      }
      html += '</section>';
    }
  });
  return html;
}

// Karte: Kapitel als Kästen, darin die Konzepte, Lage aus courseMap (tools/graphbild.mjs). Die Seite steht
// fertig im HTML; karte.js verschiebt und zoomt nur und zeigt zu einem Konzept seine Anschlüsse. Was die
// Infotafel braucht (Zusammenfassung, Links, Voraussetzungen), steht als JSON-Datenblock in der Seite,
// damit keine weitere Anfrage nötig ist. Konzepte haben keine Element-ID, damit #konzept die Karte nicht
// rollt; karte.js liest den Anker selbst.
function karteBody(d, res, course, lang, practice, up = '../') {
  const text = new Map(res.concepts.map((c) => [c.id, plain(c[lang].label)]));
  const m = courseMap(d.concepts, course.chapters, { text: (c) => text.get(c.id), title: (ch) => d.chapters[ch].title });
  const K = KARTE;
  const label = new Map(d.concepts.map((c) => [c.id, c.label]));
  const px = (n) => `${Math.round(n)}px`;
  let netz = `<svg class="netz" width="${m.width}" height="${m.height}" viewBox="0 0 ${m.width} ${m.height}" aria-hidden="true">`;
  netz += '<defs><marker id="kk-pfeil" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0.5 L8 4 L0 7.5 Z" class="kk-spitze"/></marker>'
    + '<marker id="kk-bruecke" viewBox="0 0 8 8" refX="6" refY="4" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto"><path d="M0 0.5 L8 4 L0 7.5 Z" class="kk-spitze-bruecke"/></marker></defs>';
  // Kapitelkanten laufen immer nach rechts, darum ohne Spitze; ihre Breite --b ist in Bildschirmpixeln
  // (karte.css teilt durch den Zoom) und wächst mit der Zahl der Konzeptkanten dahinter.
  for (const l of m.links) netz += `<path class="kap-kante" d="${l.d}" style="--b:${(1.5 + 0.7 * Math.sqrt(l.n)).toFixed(1)}"/>`;
  // Zwei Schichten je Kapitel: der getönte Kasten liegt unter den Kanten (nur Bild, aria-hidden), Überschrift
  // und Karten darüber. Im DOM steht jedes Kapitel als <section> mit seiner Überschrift und der Liste seiner
  // Konzepte zusammen; section, ul und li bleiben statisch, ihre Kinder liegen absolut in der Welt.
  let kaesten = '';
  let kapitelHtml = '';
  let namen = ''; // Ebene über den Karten: Kapitelnamen für die Übersicht
  const kapitel = {};
  for (const c of m.clusters) {
    const ox = c.x + K.pad;
    const oy = c.y + c.kopf + 2 * K.pad;
    const titel = esc(d.chapters[c.id].title);
    kapitel[c.id] = { nr: c.nr, t: t(lang, 'mapChapter', { nr: c.nr, title: d.chapters[c.id].title }), x: c.x, y: c.y, w: c.w, h: c.h, ...(practice.has(c.id) ? { u: `${up}${c.id}/` } : {}) };
    const lage = `left:${px(c.x)};top:${px(c.y)};width:${px(c.w)};height:${px(c.h)}`;
    kaesten += `<div class="kap" aria-hidden="true" data-ch="${esc(c.id)}" title="${titel}" style="${lage}"></div>`;
    namen += `<p class="kname" aria-hidden="true" data-ch="${esc(c.id)}" style="${lage};--kw:${Math.round(c.w)};--kh:${Math.round(c.h)}"><span class="nr">${c.nr}</span><span class="name">${titel}</span></p>`;
    c.lay.paths.forEach((p, k) => {
      const [a, b] = c.lay.edges[k];
      netz += `<path class="kk-kante" data-a="${esc(a)}" data-b="${esc(b)}" d="${pathD(p, { dx: ox, dy: oy })}" marker-end="url(#kk-pfeil)"/>`;
    });
    let karten = '';
    for (const b of c.lay.boxes) {
      const k = d.concepts.find((x) => x.id === b.id);
      karten += `<li><a class="kk" href="${esc(k.url ?? `#${b.id}`)}" draggable="false" data-id="${esc(b.id)}" style="left:${px(ox + b.x)};top:${px(oy + b.y)};width:${px(b.w)};height:${px(b.h)}">${label.get(b.id)}</a></li>`;
    }
    kapitelHtml += `<section class="kapitel" data-ch="${esc(c.id)}"><h2 style="left:${px(c.x)};top:${px(c.y)};width:${px(c.w)};min-height:${px(c.kopf)}"><span class="nr">${c.nr}</span><span>${practice.has(c.id) ? `<a href="${up}${c.id}/">${titel}</a>` : titel}</span></h2>`
      + `<ul role="list">${karten}</ul></section>`;
  }
  netz += '<g id="auswahl"></g></svg>';
  const konzepte = Object.fromEntries(d.concepts.map((c) => [c.id, { c: c.chapter, r: c.requires, s: c.summary, ...(c.url ? { u: c.url } : {}), ...(c.quelle ? { q: c.quelle } : {}) }]));
  // Für den Fortschritt (web/stand.js): je Frage nur, was die Engine zum Nachrechnen braucht.
  const fragen = d.questions.map((q) => [q.id, q.concept, q.difficulty, q.options.length]);
  const stand = Object.fromEntries(['mastered', 'likely', 'mapGap', 'tested', 'inferred', 'mapOpen'].map((k) => [k, t(lang, k)]));
  const daten = JSON.stringify({ kurs: course.id, kapitel, konzepte, fragen, stand, nachlesen: t(lang, 'nachlesen') }).replace(/</g, '\\u003c');
  const welt = `<div class="welt" id="welt" data-w="${m.width}" data-h="${m.height}" style="width:${px(m.width)};height:${px(m.height)}">${kaesten}${netz}${kapitelHtml}<div class="namen">${namen}</div></div>`;
  return { welt, daten, m };
}

// Inselkarte (Vorschau, DEVELOPMENT_PLAN §3.4): was die Tafeln und der Stand brauchen, als Datenblock der Seite;
// Geometrie (karte.<lang>.json) und Symbole (assets/karte-symbole.*) lädt insel.js von der eigenen Adresse.
const INSEL_TEXTE = ['inselFenster', 'inselWahrzeichen', 'inselVerborgen', 'inselVerborgenAb', 'inselNochNicht', 'inselKapitelSkript', 'inselKonzepte',
  'inselTransitiv', 'inselZurueck', 'inselListeTitel', 'inselLegende', 'inselGlueckwunsch', 'inselFehler', 'inselSkizze',
  'inselTeilen', 'inselTeilenTitel', 'inselTeilenEinleitung', 'inselTeilenStand', 'inselTeilenStandLeer', 'inselTeilenTextLabel', 'inselTeilenAllgemein', 'inselTeilenMitStand',
  'inselTeilenAktion', 'inselTeilenKopieren', 'inselTeilenKopiert', 'inselTeilenBild', 'inselTeilenBildGespeichert', 'inselTeilenGeteilt', 'inselTeilenFehler', 'inselTeilenHinweis',
  'inselTeilenBildTitel', 'inselTeilenBildProzent', 'inselTeilenBildFrage', 'inselTeilenBildAlt', 'inselTeilenVorschau', 'inselTeilenFormat', 'inselTeilenFormatFeed', 'inselTeilenFormatStory', 'inselTeilenArt', 'inselTeilenArtKarte', 'inselTeilenArtBalken',
  'mapRequires', 'mapLeadsTo', 'mapPractice', 'mapClose', 'mapNone', 'inSkript', 'nachlesen', 'mastered', 'likely', 'mapGap', 'mapOpen', 'tested', 'inferred'];
// Liste aller Kapitel und Konzepte der Inselkarte, fest im HTML: Die Welt ist ein Canvas, ohne diese Liste stünde kein
// Konzept als Text in der Seite (für Suchmaschinen, Screenreader vor dem Skript, ohne JavaScript). insel.js hängt nur
// Klicks und Lernstände an (data-stadt, data-id).
function inselListe(d, course, lang) {
  let html = '';
  for (const k of course.karte.kontinente) {
    html += `<h3>${esc(k[lang].titel)}</h3>`;
    for (const i of k.inseln) {
      html += `<h4>${esc(i[lang].titel)}</h4><ul role="list">`;
      for (const ch of i.kapitel) {
        if (!d.chapters[ch]) continue;
        const ids = d.concepts.filter((c) => c.chapter === ch);
        html += `<li><button type="button" data-stadt="${esc(ch)}">${esc(d.chapters[ch].title)}</button><ul role="list">${ids.map((c) => `<li><button type="button" data-id="${esc(c.id)}">${c.label}</button></li>`).join('')}</ul></li>`;
      }
      html += '</ul>';
    }
  }
  return html;
}

// Abschnitte des Hilfe-Dialogs, je ein Paar inselHilfe<Teil>Kopf / inselHilfe<Teil> in i18n.js
const HILFE_TEILE = ['Karte', 'Bewegen', 'Waehlen', 'Tafel', 'Stand', 'Wege', 'Speicher', 'Knoepfe'];
function inselDaten(d, course, lang, practice) {
  const kapitel = Object.fromEntries(course.chapters.filter((ch) => d.chapters[ch]).map((ch) => [ch, { t: d.chapters[ch].title, ...(d.chapters[ch].url ? { s: d.chapters[ch].url } : {}), ...(practice.has(ch) ? { u: `../${ch}/` } : {}) }]));
  const konzepte = Object.fromEntries(d.concepts.map((c) => [c.id, { c: c.chapter, r: c.requires, l: c.label, s: c.summary, ...(c.url ? { u: c.url } : {}), ...(c.quelle ? { q: c.quelle } : {}) }]));
  const fragen = d.questions.map((q) => [q.id, q.concept, q.difficulty, q.options.length]);
  const texte = Object.fromEntries(INSEL_TEXTE.map((k) => [k, t(lang, k)]));
  return JSON.stringify({ kurs: course.id, kursTitel: course[lang].title, lang, kapitel, konzepte, fragen, texte }).replace(/</g, '\\u003c');
}


function courseData(loaded, res, lang) {
  const { course, anchors } = loaded;
  const withQuestions = new Set(res.questions.map((q) => q.concept));
  res.levelScopes = {};
  const chapters = {};
  // Fundstelle in einem Werk (Nummer und Seiten aus werke/<werk>.json, siehe tools/werkstellen.mjs), je nach
  // `sichtbar`: versteckt gar nicht, angezeigt als Text, verlinkt dazu mit Link auf die PDF-Seite.
  const stelle = (ch, quelle) => {
    const werk = werkVon(course, ch);
    const sicht = werkSichtbar(course, werk);
    if (sicht === 'versteckt') return {};
    if (istWiki(course, werk)) return { quelle: t(lang, 'wikiStelle', { artikel: quelle.artikel }) + (quelle.abschnitt ? t(lang, 'wikiAbschnitt', { abschnitt: quelle.abschnitt }) : ''), url: wikiUrl(course, werk, quelle) };
    return fundstelle(course, loaded.werke, werk, quelle, lang, (v) => ({
      quelle: t(lang, 'werkStelle', v) + (v.stichwort ? t(lang, 'werkStichwort', v) : ''),
      ...(sicht === 'verlinkt' ? { url: `${course.werke[werk].url}#page=${v.pdfseite}` } : {}),
    })) ?? {};
  };
  for (const ch of course.chapters) {
    const werk = werkVon(course, ch);
    const w = werk && course.werke[werk];
    chapters[ch] = werk
      ? {
        title: w.kapitel[ch][lang], url: w.sichtbar === 'verlinkt' ? w.url : null,
        ...(w.sichtbar === 'versteckt' ? {} : { quelle: w.art === 'wikipedia' ? t(lang, 'wikiName', { werk: w[lang].titel }) : t(lang, 'werkName', { werk: w[lang].titel, autoren: w.autoren }) }),
      }
      : { title: anchors[ch]?.title ?? ch, url: skriptUrl(course, ch) };
  }
  return {
    course: { id: course.id, title: course[lang].title, short: course[lang].short, hue: course.hue, lang, ...(course.melden ? { melden: course.melden } : {}) },
    levels: course.levels.map((lv) => {
      const chs = expandScope(lv.scope, course.chapters);
      res.levelScopes[lv.id] = new Set(res.concepts.filter((c) => chs.has(c.chapter)).map((c) => c.id));
      return { id: lv.id, label: lv[lang].label, blurb: lv[lang].blurb, scope: res.concepts.filter((c) => chs.has(c.chapter) && withQuestions.has(c.id)).map((c) => c.id) };
    }),
    chapters,
    concepts: res.concepts.map((c) => ({
      id: c.id, chapter: c.chapter, requires: c.requires,
      label: render(c[lang].label, `${c.id} label`, { block: false }),
      summary: render(c[lang].summary, `${c.id} summary`, { block: false }),
      url: skriptUrl(course, c.chapter, c.anchor),
      ...(c.quelle ? stelle(c.chapter, c.quelle) : {}),
    })),
    questions: res.questions.map((q) => ({
      id: q.id, concept: q.concept, difficulty: q.difficulty, type: q.type, correct: q.correct,
      ...(q.shuffle === false ? { shuffle: false } : {}),
      ...(q.group ? { group: q.group } : {}),
      ...(q.anchor ? { url: skriptUrl(course, q.chapter, q.anchor) } : {}),
      ...(q.quelle ? stelle(q.chapter, q.quelle) : {}),
      q: render(q[lang].q, q.id),
      options: q[lang].options.map((o, i) => render(o, `${q.id} option ${i}`, { block: false })),
      explain: render(q[lang].explain, `${q.id} explain`),
    })),
  };
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// Assets
for (const f of ['app.js', 'engine.js', 'fortschritt.js', 'i18n.js', 'karte.js', 'stand.js', 'style.css', 'review.css', 'karte.css', 'insel.js', 'insel.css', 'karte-geo.js', 'teilen.js', 'logo.svg', 'favicon.svg']) cpSync(join(root, 'web', f), join(out, 'assets', f));
// Symbole für Crawler und Geräte ohne SVG-Favicon, unter ihren Standardadressen (tools/favicon.mjs zeichnet sie aus favicon.svg)
for (const f of ['favicon.ico', 'apple-touch-icon.png']) {
  if (!existsSync(join(root, 'web', f))) throw new Error(`web/${f} fehlt: node tools/favicon.mjs`);
  cpSync(join(root, 'web', f), join(out, f));
}
// Symbole der Wissenskarte (Phase 2, noch von keiner Seite benutzt): Sprite und Manifest aus tools/karte-symbole.mjs
const kartenSymbole = alleSymbole();
write(join(out, 'assets', 'karte-symbole.svg'), symbolSprite(kartenSymbole));
write(join(out, 'assets', 'karte-symbole.json'), JSON.stringify(symbolManifest(kartenSymbole)));
const symbolNamen = new Set(kartenSymbole.map((s) => s.name));
const katexDist = join(root, 'node_modules', 'katex', 'dist');
cpSync(join(katexDist, 'katex.min.css'), join(out, 'assets', 'katex', 'katex.min.css'));
cpSync(join(root, 'node_modules', 'katex', 'LICENSE'), join(out, 'assets', 'katex', 'LICENSE'));   // MIT verlangt den Lizenztext bei der Weitergabe
for (const f of readdirSync(join(katexDist, 'fonts'))) if (f.endsWith('.woff2')) cpSync(join(katexDist, 'fonts', f), join(out, 'assets', 'katex', 'fonts', f));

// Open Graph (tools/og.mjs): eine Karte für die Seite, eine je Kurs und Sprache. Der
// Alternativtext setzt sich aus denselben Texten zusammen, die tools/vorschaubild.mjs ins Bild zeichnet.
mkdirSync(join(out, 'assets', 'og'), { recursive: true });
let ogPages = 0;
// insel: das Bild der Karte der Inhalte (Ausschnitt der Inselwelt mit Tafel) statt Logo und Text
function ogKarte(file, lang, title, line, { insel = false } = {}) {
  const src = join(root, 'web', 'og', file);
  if (!existsSync(src)) throw new Error(`web/og/${file} fehlt: node tools/vorschaubild.mjs`);
  cpSync(src, join(out, 'assets', 'og', file));
  const { width, height } = pngSize(readFileSync(src));
  const alt = insel
    ? `${t(lang, 'ogKarteBild')}. Darauf: ${t(lang, 'mapHeading')}: ${title}. ${line}.`
    : `${t(lang, 'ogLogo')}. Daneben: ${t(lang, 'ogEyebrow')}: ${title}. ${line}.`;
  return { url: `${site.SITE_ORIGIN}/assets/og/${file}`, width, height, alt };
}
const og = (path, title, description, image, lang) => {
  ogPages++;
  return ogHead({ url: `${site.SITE_ORIGIN}/${path}`, title, description, image, siteName: 'assess', locale: t(lang, 'ogLocale') });
};
// Strukturierte Daten. Kein Rich Result zu erwarten; sie sagen Suchmaschinen, was die Seite ist: ein Quiz zu einem
// Skript, von derselben Person wie konradvoelkel.com (@id dort) und die Skripte (deren Buch-Knoten heißt <url>#work).
// `<` maskiert, damit kein Text das <script> schließt; die CSP lässt den Block zu, er wird nicht ausgeführt.
let ldBlocks = 0;
const jsonld = (graph) => (ldBlocks++, '') + `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
const autor = {
  '@type': 'Person', '@id': site.SITE_AUTOR_ID, name: site.SITE_AUTOR, url: site.SITE_AUTOR_URL,
  ...(site.SITE_AUTOR_TITEL ? { jobTitle: site.SITE_AUTOR_TITEL } : {}),
  ...(site.SITE_AUTOR_SAMEAS ? { sameAs: site.SITE_AUTOR_SAMEAS.split(',').map((u) => u.trim()).filter(Boolean) } : {}),
};
const websiteId = `${site.SITE_ORIGIN}/#website`;
// Seite und Brotkrumen für Seiten ohne eigenen Typ (Über, Impressum, Datenschutz, Karten): `krumen` ist [[Name, URL], …] von der Startseite an
const seitenLd = ({ url, name, description, typ = 'WebPage', krumen, about }) => [
  { '@type': typ, '@id': `${url}#webpage`, url, name, description, inLanguage: 'de', isPartOf: { '@id': websiteId }, ...(about ? { about: { '@id': about } } : {}) },
  { '@type': 'BreadcrumbList', itemListElement: krumen.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) },
];
const katexLink = (root) => `<link rel="stylesheet" href="${root}assets/katex/katex.min.css">`;
const siteKarte = ogKarte('site.de.png', 'de', t('de', 'ogSiteTitle'), t('de', 'ogSiteLine'));

const footer = '<footer><a href="{{base}}ueber/">Über</a><a href="{{base}}impressum/">Impressum</a><a href="{{base}}datenschutz/">Datenschutz</a></footer>';
const common = (base) => ({ robots: robotsMeta, staging: stagingBanner, footer: fill(footer, { base }) });

// Kurse
const cards = [];
const llmsKurse = [], llmsSeiten = [];   // für llms.txt (nur deutsch), gesammelt beim Schreiben der Seiten
const sitemap = [];
// Werke aller Kurse und wie sichtbar sie sind; versteckte prüft der Bau am Ende gegen dist (Titel, Autoren).
const alleWerke = {};
let failed = false;
// Pfade, die neben den Kapitelseiten im Kursordner liegen (dazu die Sprachkürzel, DEVELOPMENT_PLAN §4).
// Dateiname eines Kapitels in fragen/ (Schrägstrich als __; der Chat in web/app.js rechnet genauso)
const fragenDatei = (ch) => ch.replaceAll('/', '__');
const RESERVED = new Set(['review', 'karte', 'assets', 'fragen']);
for (const name of readdirSync(join(root, 'courses')).sort()) {
  const loaded = loadCourse(join(root, 'courses', name));
  Object.assign(alleWerke, loaded.course.werke ?? {});
  const res = validate(loaded);
  if (res.errors.length) {
    for (const e of res.errors) console.error(`FEHLER ${name}: ${e}`);
    failed = true;
    continue;
  }
  const { course } = loaded;
  const lang = course.languages[0];
  // Die Daten des Chats: ein Index (Graph, Konzepte, Fragen mit Metadaten und Zahl der Antworten, ohne Text) und je Kapitel
  // eine Datei mit den Texten (Frage, Antworten, Erklärung). Alles in einer Datei waren 8 MB (534 KB gzip) auf jeder Kapitelseite.
  for (const l of course.languages) {
    const voll = courseData(loaded, res, l), kapVon = new Map(voll.concepts.map((c) => [c.id, c.chapter])), je = new Map();
    for (const { q, options, explain, ...meta } of voll.questions) {
      const ch = kapVon.get(meta.concept);
      if (!je.has(ch)) je.set(ch, {});
      je.get(ch)[meta.id] = { q, options, explain };
    }
    write(join(out, name, `data.${l}.json`), JSON.stringify({ ...voll, questions: voll.questions.map(({ q, options, explain, ...meta }) => ({ ...meta, n: options.length })) }));
    for (const [ch, texte] of je) write(join(out, name, 'fragen', `${fragenDatei(ch)}.${l}.json`), JSON.stringify(texte));
  }
  // Wissenskarte (Phase 1: nur die Daten, noch keine Seite): Geometrie aus tools/karte-layout.mjs, dazu Namen und
  // Motivbeschreibungen in der Sprache. Die Schilderbreiten hängen an den Namen, deshalb je Sprache eine Datei.
  if (course.karte) for (const w of Object.values(course.karte.wahrzeichen)) if (!symbolNamen.has(w.kennung)) { console.error(`FEHLER ${name}: Wahrzeichen ${w.kennung} gibt es nicht als Symbol (tools/karte-symbole.mjs)`); failed = true; }
  if (course.karte) for (const l of course.languages) write(join(out, name, `karte.${l}.json`), JSON.stringify(karteDaten(loaded, res, l)));
  {
    const d = courseData(loaded, res, lang);
    write(join(out, name, 'review', 'index.html'), fill(tpl('review.html'), { ...common('../../'), short: esc(course[lang].short), body: reviewBody(d, res, course) }));
  }
  const courseVars = { lang, id: esc(name), short: esc(course[lang].short), mapTitle: esc(t(lang, 'mapHeading')), mapKurz: esc(t(lang, 'mapKurz')) };
  const kursKarte = ogKarte(`${name}.${lang}.png`, lang, course[lang].title, t(lang, 'ogCourseLine'));
  const kursTitel = t(lang, 'courseTitle', { course: course[lang].title, short: course[lang].short });
  const d = courseData(loaded, res, lang);
  const asked = new Set(d.questions.map((q) => q.concept));
  // Kapitel mit eigener Seite, in Buchreihenfolge. Die Kursseite verlinkt sie statisch (zugeklappt, der Chat
  // bleibt vorne): sonst erreichte man sie nur per Klick in der Karte, und kein Crawler fände sie.
  const kapitelSeiten = course.chapters.filter((ch) => d.concepts.some((c) => c.chapter === ch && asked.has(c.id)));
  const kapitelwahl = `<div class="msg aside"><div class="bubble"><details class="kapitelwahl"><summary>${esc(t(lang, 'chapterList', { n: kapitelSeiten.length }))}</summary>`
    + `<ul class="topics">${kapitelSeiten.map((ch) => `<li><a href="${esc(ch)}/">${esc(d.chapters[ch].title)}</a></li>`).join('')}</ul></details></div></div>`;
  const kursText = t(lang, 'courseDescription', { course: course[lang].title });
  const llmsKurs = { titel: course[lang].title, url: `${site.SITE_ORIGIN}/${name}/`, beschreibung: kursText, kapitel: [] };
  if (lang === 'de') llmsKurse.push(llmsKurs);
  const kursUrl = `${site.SITE_ORIGIN}/${name}/`;
  const skriptBase = course.skript[''];
  // Ein, zwei Sätze, die ohne JavaScript sagen, was die Seite tut, mit dem Link ins Skript gleich vorne.
  const lead = esc(t(lang, 'courseLead', { skript: '\u0000', author: site.SITE_AUTOR }))
    .replace('\u0000', `<a href="${esc(skriptBase)}">„${esc(course[lang].title)}“</a>`);
  const kursQuiz = {
    '@type': 'LearningResource', '@id': `${kursUrl}#quiz`, name: kursTitel, description: kursText, url: kursUrl,
    inLanguage: lang, learningResourceType: 'Quiz', interactivityType: 'active', isAccessibleForFree: true,
    ...(course.niveau ? { educationalLevel: course.niveau } : {}),
    isBasedOn: { '@type': ['Book', 'LearningResource'], '@id': `${skriptBase}#work`, name: course[lang].title, url: skriptBase },
    author: autor, isPartOf: { '@id': websiteId },
  };
  write(join(out, name, 'index.html'), fill(tpl('course.html'), {
    ...common('../'), ...courseVars, root: '../', base: '', chapterAttr: '', pfad: '', kurs: `<strong>${esc(course[lang].short)}</strong>`,
    // Die Begrüßung steht fertig im HTML: Sie ist der größte Inhalt der Seite, und solange app.js sie erst
    // nach den Kursdaten (6 MB) schrieb, kam sie mobil nach 3 s (Lighthouse, 2026-11-18). app.js erkennt
    // .hallo und begrüßt nicht noch einmal.
    intro: kapitelwahl.replace('<div class="bubble">', `<div class="bubble"><p>${lead}</p>`)
      + `<div class="msg bot hallo"><div class="bubble"><p>${esc(t(lang, 'hello', { course: course[lang].title, min: Math.min(...res.questions.map((q) => q[lang].options.length)), max: Math.max(...res.questions.map((q) => q[lang].options.length)) }))}</p></div></div>`,
    pageTitle: esc(kursTitel), description: esc(kursText), katexCss: '', fragenPreload: '',
    og: og(`${name}/`, kursTitel, kursText, kursKarte, lang), heading: esc(course[lang].title),
    jsonld: jsonld([kursQuiz, { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'assess', item: `${site.SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: course[lang].title, item: kursUrl },
    ] }]),
  }));
  sitemap.push(`${name}/`);
  // Kapitelseiten: dieselbe Seite, die Runde fragt nur die Konzepte des Kapitels (Voraussetzungen
  // außerhalb nur in der Diagnose). Der statische Einstieg nennt Kapitel und Themen, damit die Seite
  // auch ohne Skript sagt, worum es geht.
  for (const ch of kapitelSeiten) {
    const cs = d.concepts.filter((c) => c.chapter === ch && asked.has(c.id));
    const pfad = ch;
    const top = pfad.split('/')[0];
    if (!/^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(pfad) || RESERVED.has(top) || course.languages.includes(top)) throw new Error(`${name}: Kapitel ${ch} taugt nicht als Pfad`);
    const n = d.questions.filter((q) => cs.some((c) => c.id === q.concept)).length;
    const up = '../'.repeat(pfad.split('/').length);
    // Ein Kapitel aus einem Werk stammt aus dessen Skript, nicht aus dem des Kurses. Ist das Werk versteckt,
    // nennt die Seite keine Quelle (Texte „…Frei“), angezeigt als Text, verlinkt mit Link aufs PDF.
    const werk = werkVon(course, ch);
    const sicht = werkSichtbar(course, werk);
    const vars = { chapter: d.chapters[ch].title, course: werk && sicht !== 'versteckt' ? course.werke[werk][lang].titel : course[lang].title, short: course[lang].short, n, max: PARAMS.chapterMaxQuestions };
    // Titel höchstens 60, Beschreibung höchstens 155 Zeichen (sonst kürzt die Suche ab): erste passende Fassung des Titels,
    // an die Beschreibung so viele Themen des Kapitels, wie hineinpassen
    const kapTitel = metaTitel(lang, vars);
    const beschreibung = metaBeschreibung(lang, !werk ? 'chapterDescription' : sicht === 'versteckt' ? 'chapterDescriptionFrei' : 'chapterDescriptionWerk', vars, cs.map((c) => plain(c.label)));
    const verweis = (text) => (d.chapters[ch].url ? `<a href="${esc(d.chapters[ch].url)}">${esc(text)}</a>` : esc(text));
    const quellZeile = !werk
      ? esc(t(lang, 'chapterSkript', { link: '\u0000' })).replace('\u0000', verweis(`„${d.chapters[ch].title}“`))
      : sicht === 'versteckt' ? '' : esc(t(lang, 'chapterWerk', { quelle: '\u0000' })).replace('\u0000', verweis(d.chapters[ch].quelle));
    // Statischer Erklärblock aus dem Graphen: je Konzept sein Lernziel, dazu die Kapitel davor und danach (nur mit eigener
    // Seite). Er verrät keine Frage. Eingeklappt, damit die erste Frage nicht nach unten rutscht; die Suchmaschinen lesen ihn trotzdem.
    const kapDavor = new Set(), kapDanach = new Set(), inKap = new Set(cs.map((c) => c.id));
    for (const c of d.concepts) {
      if (c.chapter === ch) for (const r of c.requires) { const rc = d.concepts.find((x) => x.id === r)?.chapter; if (rc && rc !== ch) kapDavor.add(rc); }
      else if (c.requires.some((r) => inKap.has(r))) kapDanach.add(c.chapter);
    }
    const kapLinks = (set, nimm) => course.chapters.filter((x) => set.has(x) && kapitelSeiten.includes(x)).slice(...nimm)
      .map((x) => `<a href="${up}${esc(x)}/">${esc(d.chapters[x].title)}</a>`).join(', ');
    const davor = kapLinks(kapDavor, [-8]), danach = kapLinks(kapDanach, [0, 8]);
    const info = `<details class="kapitelinfo"><summary>${esc(t(lang, 'chapterInfo'))}</summary>`
      + `<ul class="topics konzepte">${cs.map((c) => `<li><strong>${c.label}</strong>: ${c.summary}</li>`).join('')}</ul>`
      + (davor ? `<p>${esc(t(lang, 'chapterRequires'))}: ${davor}</p>` : '') + (danach ? `<p>${esc(t(lang, 'chapterLeadsTo'))}: ${danach}</p>` : '') + '</details>';
    const intro = `<div class="msg bot"><div class="bubble"><p>${esc(t(lang, werk && (sicht === 'versteckt' || istWiki(course, werk)) ? 'chapterIntroFrei' : 'chapterIntro', vars))}</p>`
      + `<ul class="topics">${cs.map((c) => `<li>${c.label}</li>`).join('')}</ul>`
      + (quellZeile ? `<p>${quellZeile}</p>` : '') + info
      + `<noscript><p>${esc(t(lang, 'chapterNoScript'))}</p></noscript></div></div>`;
    const kapUrl = `${kursUrl}${pfad}/`;
    const buch = werk && (istWiki(course, werk)
      ? { '@type': 'WebSite', name: course.werke[werk][lang].titel, url: course.werke[werk].url }
      : {
        '@type': 'Book', name: course.werke[werk][lang].titel, author: course.werke[werk].autoren.split(/,\s*/).map((name) => ({ '@type': 'Person', name })),
        ...(sicht === 'verlinkt' ? { url: course.werke[werk].url } : {}),
      });
    const kapLd = [
      {
        '@type': 'LearningResource', '@id': `${kapUrl}#quiz`, name: kapTitel, description: beschreibung,
        url: kapUrl, inLanguage: lang, learningResourceType: 'Quiz', interactivityType: 'active', isAccessibleForFree: true,
        ...(course.niveau ? { educationalLevel: course.niveau } : {}),
        teaches: res.concepts.filter((c) => cs.some((x) => x.id === c.id)).map((c) => plain(c[lang].label)),
        ...(!werk ? { isBasedOn: d.chapters[ch].url } : sicht === 'versteckt' ? {} : { isBasedOn: buch }),
        isPartOf: { '@id': `${kursUrl}#quiz` }, author: autor,
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'assess', item: `${site.SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: course[lang].title, item: kursUrl },
          { '@type': 'ListItem', position: 3, name: d.chapters[ch].title, item: kapUrl },
        ],
      },
      // Der Kurs, zu dem das Kapitel gehört (isPartOf oben zeigt darauf): knapp, die Einzelheiten stehen auf der Kursseite
      { '@type': 'LearningResource', '@id': `${kursUrl}#quiz`, name: kursTitel, url: kursUrl },
    ];
    write(join(out, name, pfad, 'index.html'), fill(tpl('course.html'), {
      ...common(`../${up}`), ...courseVars, root: `../${up}`, base: up,
      chapterAttr: ` data-chapter="${esc(ch)}"`, intro,
      // Der Weg zurück zur Kursseite als Pfad (dieselbe Stufe wie in der BreadcrumbList), das h1 ist das Kapitel.
      pfad: `<nav class="pfad" aria-label="${esc(t(lang, 'breadcrumb'))}"><ol role="list"><li><a href="${up}"><strong>${esc(course[lang].short)}</strong><span class="sr-only"> (${esc(course[lang].title)})</span></a></li></ol></nav>`,
      kurs: '',
      pageTitle: esc(kapTitel), description: esc(beschreibung),
      og: og(`${name}/${pfad}/`, kapTitel, beschreibung, kursKarte, lang),
      heading: esc(d.chapters[ch].title), jsonld: jsonld(kapLd),
      // Kapitelseiten zeigen die erste Frage gleich nach dem Laden: das Stylesheet gehört in den Kopf, sonst
      // blitzt eine Formel ungestylt auf. Nur die Kursseite (erste Formel erst nach einem Klick) lädt es nach.
      katexCss: katexLink(`../${up}`),
      // Die Texte dieses Kapitels gleich mitladen, parallel zum Index
      fragenPreload: `<link rel="preload" href="${up}fragen/${fragenDatei(ch)}.${lang}.json" as="fetch" crossorigin>`,
    }));
    sitemap.push(`${name}/${pfad}/`);
    llmsKurs.kapitel.push({ titel: d.chapters[ch].title, url: kapUrl, beschreibung });
  }
  const practice = new Set(kapitelSeiten);
  // Karte der Inhalte: die Inselwelt unter karte/ (Ansicht Schön und Schnucklig), die Vektorkarte darunter unter
  // karte/simpel/ (Ansicht Simpel); beide verlinken einander über den Schalter der Ansicht.
  const kartenTitel = t(lang, 'mapPageTitle', { short: course[lang].short, course: course[lang].title });
  const k = karteBody(d, res, course, lang, practice, '../../');
  const ansichtTexte = { ansicht: esc(t(lang, 'inselAnsicht')), simpel: esc(t(lang, 'inselSimpel')), schoen: esc(t(lang, 'inselSchoen')), schnucklig: esc(t(lang, 'inselSchnucklig')) };
  write(join(out, name, 'karte', 'simpel', 'index.html'), fill(tpl('karte.html'), {
    ...common('../../../'), lang, welt: k.welt, daten: k.daten, short: esc(course[lang].short), ...ansichtTexte,
    pageTitle: esc(t(lang, 'mapSimpelTitle', { short: course[lang].short, course: course[lang].title })), heading: esc(t(lang, 'mapHeading')),
    description: esc(t(lang, 'mapDescription', { course: course[lang].title, n: d.concepts.length, k: k.m.clusters.length })),
    og: og(`${name}/karte/simpel/`, t(lang, 'mapSimpelTitle', { short: course[lang].short, course: course[lang].title }),
      t(lang, 'mapDescription', { course: course[lang].title, n: d.concepts.length, k: k.m.clusters.length }), kursKarte, lang),
    jsonld: jsonld(seitenLd({
      url: `${kursUrl}karte/simpel/`, name: t(lang, 'mapSimpelTitle', { short: course[lang].short, course: course[lang].title }),
      description: t(lang, 'mapDescription', { course: course[lang].title, n: d.concepts.length, k: k.m.clusters.length }), about: `${kursUrl}#quiz`,
      krumen: [['assess', `${site.SITE_ORIGIN}/`], [course[lang].title, kursUrl], [t(lang, 'mapHeading'), `${kursUrl}karte/`], [t(lang, 'inselSimpel'), `${kursUrl}karte/simpel/`]],
    })),
    mapLabel: esc(t(lang, 'mapLabel')), hint: esc(t(lang, 'mapHint')), keys: esc(t(lang, 'mapKeys')),
    none: esc(t(lang, 'mapNone')), zoomGroup: esc(t(lang, 'zoomGroup')),
    noScript: esc(t(lang, 'mapNoScript')), toChat: esc(t(lang, 'mapToChat')), close: esc(t(lang, 'mapClose')),
    inSkript: esc(t(lang, 'inSkript')), practice: esc(t(lang, 'mapPractice')), requires: esc(t(lang, 'mapRequires')),
    leadsTo: esc(t(lang, 'mapLeadsTo')), legend: esc(t(lang, 'mapLegend')), mastered: esc(t(lang, 'mastered')), likely: esc(t(lang, 'likely')),
    gaps: esc(t(lang, 'gaps')), open: esc(t(lang, 'mapOpen')), zoomIn: esc(t(lang, 'zoomIn')), zoomOut: esc(t(lang, 'zoomOut')), zoomFit: esc(t(lang, 'zoomFit')),
  }));
  sitemap.push(`${name}/karte/simpel/`);
  llmsKurs.karteSimpel = { titel: t(lang, 'mapSimpelTitle', { short: course[lang].short, course: course[lang].title }), url: `${kursUrl}karte/simpel/`, beschreibung: t(lang, 'mapDescription', { course: course[lang].title, n: d.concepts.length, k: k.m.clusters.length }) };
  const inselBeschreibung = t(lang, 'inselDescription', { course: course[lang].title, n: d.concepts.length, k: k.m.clusters.length });
  write(join(out, name, 'karte', 'index.html'), fill(tpl('insel.html'), {
    ...common('../../'), lang, short: esc(course[lang].short), daten: inselDaten(d, course, lang, practice), ...ansichtTexte,
    pageTitle: esc(kartenTitel), heading: esc(t(lang, 'mapHeading')), description: esc(inselBeschreibung),
    jsonld: jsonld(seitenLd({
      url: `${kursUrl}karte/`, name: kartenTitel, description: inselBeschreibung, about: `${kursUrl}#quiz`,
      krumen: [['assess', `${site.SITE_ORIGIN}/`], [course[lang].title, kursUrl], [t(lang, 'mapHeading'), `${kursUrl}karte/`]],
    })),
    og: og(`${name}/karte/`, kartenTitel, inselBeschreibung, ogKarte(`${name}-karte.${lang}.png`, lang, course[lang].title, t(lang, 'ogKarteLine'), { insel: true }), lang), mapLabel: esc(t(lang, 'inselLabel')),
    hint: esc(t(lang, 'inselHint')), keys: esc(t(lang, 'inselKeys')),
    noScript: `${esc(t(lang, 'inselNoScript'))} <a href="simpel/">${esc(t(lang, 'inselNoScriptLink'))}</a>`, laden: esc(t(lang, 'inselLaden')),
    toChat: esc(t(lang, 'mapToChat')), close: esc(t(lang, 'mapClose')), zoomGroup: esc(t(lang, 'zoomGroup')), zoomIn: esc(t(lang, 'zoomIn')),
    zoomOut: esc(t(lang, 'zoomOut')), zoomFit: esc(t(lang, 'zoomFit')),
    liste: esc(t(lang, 'inselListe')), listeTitel: esc(t(lang, 'inselListeTitel')), listeInhalt: inselListe(d, course, lang),
    hilfe: esc(t(lang, 'inselHilfe')), hilfeTitel: esc(t(lang, 'inselHilfeTitel')),
    hilfeInhalt: HILFE_TEILE.map((k) => `<h3>${esc(t(lang, `inselHilfe${k}Kopf`))}</h3><p>${esc(t(lang, `inselHilfe${k}`))}</p>`).join('\n  '),
  }));
  sitemap.push(`${name}/karte/`);
  llmsKurs.karte = { titel: kartenTitel, url: `${kursUrl}karte/`, beschreibung: inselBeschreibung };
  cards.push({ name, course, lang, n: res.questions.length, concepts: res.concepts.length });
  console.log(`${name}: ${res.concepts.length} Konzepte, ${res.questions.length} Fragen`);
}
if (failed) { console.error('build.mjs: abgebrochen, erst node tools/check.mjs'); process.exit(1); }

// Je Kurs der Chat als Karte, darunter klein die Karte der Inhalte.
const cardHtml = cards.map(({ name, course, lang, concepts }) => `<li><a href="${esc(name)}/"><strong>${esc(course[lang].short)}</strong> ${esc(course[lang].title)}<span>${course.levels.map((l) => esc(l[lang].label)).join(' · ')}</span></a>`
  + `<a class="karte-link" href="${esc(name)}/karte/"><strong>${esc(t(lang, 'mapHeading'))}</strong><span>${esc(t(lang, 'mapLinkHint', { n: concepts }))}</span></a></li>`).join('\n');
const startText = t('de', 'siteDescription');
write(join(out, 'index.html'), fill(tpl('landing.html'), {
  ...common(''), cards: cardHtml, description: esc(startText), title: esc(t('de', 'siteTitle')), h1: esc(t('de', 'siteH1')), tagline: esc(t('de', 'siteTagline')), og: og('', t('de', 'siteTitle'), startText, siteKarte, 'de'),
  jsonld: jsonld([{
    '@type': 'WebSite', '@id': websiteId, url: `${site.SITE_ORIGIN}/`, name: 'assess', alternateName: 'Assessment-Center',
    description: startText, inLanguage: 'de', author: autor, publisher: { '@id': site.SITE_AUTOR_ID },
    hasPart: cards.map(({ name }) => ({ '@id': `${site.SITE_ORIGIN}/${name}/#quiz` })),
  }, { '@type': 'WebPage', '@id': `${site.SITE_ORIGIN}/#webpage`, url: `${site.SITE_ORIGIN}/`, name: t('de', 'siteTitle'), description: startText, inLanguage: 'de', isPartOf: { '@id': websiteId }, about: { '@id': websiteId } }]),
}));

// Rechtstexte und die Seite „Über“
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
// AUSPROBIEREN: wer über eine Suche auf „Über“ landet, findet hier den Weg zum Chat (Knopf zur Startseite)
// KONZEPTE: Zahl der Konzepte des ersten Kurses (aus dem Graphen); STAND: Datum der obersten Version in CHANGELOG.md
const standDatum = (() => {
  const m = readFileSync(join(root, 'CHANGELOG.md'), 'utf8').match(/^## \S+ \((\d{4})-(\d{2})-(\d{2})\)/m);
  if (!m) throw new Error('CHANGELOG.md: oberste Überschrift ohne Datum');
  const monate = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  return `${Number(m[3])}. ${monate[Number(m[2]) - 1]} ${m[1]}`;
})();
const legal = { KONZEPTE: String(cards[0].concepts), STAND: standDatum, AUSPROBIEREN: '<a class="ausprobieren" href="../"><strong>Ausprobieren</strong><small>ohne Anmeldung</small></a>', VERSION: esc(version), KONTAKT: esc(site.SITE_KONTAKT), ANSCHRIFT: site.SITE_ANSCHRIFT.split('|').map((l) => `<br>${esc(l)}`).join('') };
for (const page of ['ueber', 'impressum', 'datenschutz']) {
  const datei = readFileSync(join(root, 'texte', `${page}.md`), 'utf8');
  const fm = datei.match(/^---\nbeschreibung: (.+)\n---\n/);
  if (!fm) throw new Error(`texte/${page}.md: Kopf mit „beschreibung:“ fehlt (für description und og:description)`);
  // {{werk <name>}}…{{sonst}}…{{/werk}}: der erste Teil, wenn das Werk genannt werden darf, sonst der zweite.
  const src = datei.slice(fm[0].length).replace(/\{\{werk ([a-z0-9-]+)\}\}([\s\S]*?)(?:\{\{sonst\}\}([\s\S]*?))?\{\{\/werk\}\}/g, (_, w, ja, nein = '') => {
    if (!alleWerke[w]) throw new Error(`texte/${page}.md: Werk ${w} unbekannt`);
    return alleWerke[w].sichtbar === 'versteckt' ? nein : ja;
  });
  if (/\{\{/.test(src)) throw new Error(`texte/${page}.md: {{…}} nicht aufgelöst`);
  let bodyHtml = mdPage(src).replace(/__(\w+)__/g, (_, k) => {
    if (!(k in legal)) throw new Error(`texte/${page}.md: __${k}__ unbekannt`);
    return legal[k];
  });
  const title = src.match(/^# (.*)$/m)[1];
  write(join(out, page, 'index.html'), fill(tpl('page.html'), {
    ...common('../'), title: esc(title), body: bodyHtml, description: esc(fm[1]),
    og: og(`${page}/`, `${title} · assess`, fm[1], siteKarte, 'de'),
    jsonld: jsonld(seitenLd({
      url: `${site.SITE_ORIGIN}/${page}/`, name: `${title} · assess`, description: fm[1], typ: page === 'ueber' ? 'AboutPage' : 'WebPage',
      krumen: [['assess', `${site.SITE_ORIGIN}/`], [title, `${site.SITE_ORIGIN}/${page}/`]],
    })),
  }));
  llmsSeiten.push({ titel: title, url: `${site.SITE_ORIGIN}/${page}/`, beschreibung: fm[1] });
}

// Content-Signal (Cloudflares Vorschlag für robots.txt, nur eine Willenserklärung, keine Sperre): Suche, KI-Antworten und KI-Training sind
// erwünscht (Konrad, 2026-12-09). Die Inhalte stehen unter CC BY-SA 4.0, der Code unter AGPL-3.0; das Signal ändert daran nichts.
const CONTENT_SIGNAL = 'search=yes, ai-input=yes, ai-train=yes';
write(join(out, 'robots.txt'), staging ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nContent-Signal: ${CONTENT_SIGNAL}\nAllow: /\n\nSitemap: ${site.SITE_ORIGIN}/sitemap.xml\n`);
// llms.txt: Name, Zusammenfassung, Kurse mit Kapiteln, Über/Impressum/Datenschutz (tools/llms.mjs)
write(join(out, 'llms.txt'), llmsTxt({
  name: 'assess',
  zusammenfassung: t('de', 'siteDescription'),
  absaetze: [`Ein privates Angebot von ${site.SITE_AUTOR} (${site.SITE_AUTOR_URL}). Kein Konto, kein Tracking: Alles läuft im Browser, die Antworten verlassen ihn nicht. Die Fragen hat ein Sprachmodell aus dem Skript erzeugt, sie sind geprüft und über das „?“ an jeder Frage meldbar. Code: AGPL-3.0, Inhalte: CC BY-SA 4.0.`],
  kurse: llmsKurse, seiten: llmsSeiten,
}));
if (!staging) {
  const urls = ['', ...sitemap, 'ueber/'].map((u) => `<url><loc>${esc(`${site.SITE_ORIGIN}/${u}`)}</loc></url>`).join('\n');
  write(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}
if (!existsSync(join(out, 'index.html'))) throw new Error('kein index.html');
// Versionierte Assets (tools/versionen.mjs): ?v=<Hash> an allen Verweisen, damit der Server sie unveränderlich ausliefern darf
const assetVersion = versioniere(out);
const versionFehler = pruefeVersionen(out, assetVersion);
if (versionFehler.length) { for (const e of versionFehler) console.error(`FEHLER Versionen: ${e}`); process.exit(1); }
console.log(`Assets: Version ${assetVersion}`);
// Unverlinkt, mit noindex und ohne Open-Graph-Karte: die Review-Seite.
const versteckt = readdirSync(join(root, 'courses')).flatMap((c) => ['review'].map((p) => join(c, p)).filter((p) => existsSync(join(out, p, 'index.html'))));
const ogRes = pruefeOg(out, site.SITE_ORIGIN, { ohne: versteckt, mindestens: ogPages });
const metaRes = pruefeMeta(out, { ohne: versteckt });
if (metaRes.errors.length) { for (const e of metaRes.errors) console.error(`FEHLER Metadaten: ${e}`); process.exit(1); }
console.log(`Metadaten: ${metaRes.n} Seiten geprüft (Titel höchstens 62, Beschreibung höchstens 160 Zeichen)`);
if (ogRes.errors.length) { for (const e of ogRes.errors) console.error(`FEHLER Open Graph: ${e}`); process.exit(1); }
console.log(`Open Graph: ${ogRes.pages} Seiten geprüft`);
const ldRes = pruefeJsonLd(out, site.SITE_ORIGIN, { mindestens: ldBlocks });
if (ldRes.errors.length) { for (const e of ldRes.errors) console.error(`FEHLER JSON-LD: ${e}`); process.exit(1); }
console.log(`JSON-LD: ${ldRes.blocks} Blöcke geprüft`);
const waisen = verwaist(out, { ohne: versteckt });
if (waisen.length) { for (const w of waisen) console.error(`FEHLER: ${w} ist von keiner Seite statisch verlinkt`); process.exit(1); }
for (const v of versteckt) if (!/<meta name="robots" content="noindex/.test(readFileSync(join(out, v, 'index.html'), 'utf8'))) { console.error(`FEHLER: ${v} ohne noindex`); process.exit(1); }
const zuVersteckt = verlinktAuf(out, versteckt);
if (zuVersteckt.length) { for (const [q, z] of zuVersteckt) console.error(`FEHLER: ${q} verlinkt ${z}, die Seite bleibt unverlinkt`); process.exit(1); }
if (!staging && versteckt.some((v) => readFileSync(join(out, 'sitemap.xml'), 'utf8').includes(`/${v}/`))) { console.error('FEHLER: versteckte Seite in der Sitemap'); process.exit(1); }
// Ein verstecktes Werk (sichtbar: versteckt) steht nirgends in dist: weder sein Titel noch ein Autorenname.
const verraeter = Object.values(alleWerke).filter((w) => w.sichtbar === 'versteckt')
  .flatMap((w) => [...Object.keys(w).filter((k) => w[k]?.titel).map((k) => w[k].titel), ...String(w.autoren).split(/,\s*/)]);
const genannt = nenntIrgendwo(out, verraeter);
if (genannt.length) { for (const [f, w] of genannt) console.error(`FEHLER: ${f} nennt „${w}“, das Werk ist versteckt`); process.exit(1); }
const h1 = ohneEinH1(out);
if (h1.length) { for (const [w, n] of h1) console.error(`FEHLER: ${w} hat ${n} h1 statt einem`); process.exit(1); }
console.log(`build.mjs: ${out}${staging ? ' (Vorschau, noindex)' : ''}`);
