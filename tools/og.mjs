// Open Graph: die Tags je Seite und die Prüfung des fertigen Baums.
//
// Open Graph kennt keine relativen URLs, die Adresse steht also in jedem Kopf. Damit sie nicht still
// verrottet (eine falsche Karte sehen nur Crawler), prüft pruefeOg() nach dem Bau: jede öffentliche
// Seite trägt den vollen Satz genau einmal, og:url gleich canonical, jede absolute URL liegt unter
// SITE_ORIGIN und zeigt auf eine Datei dieses Baus, und das Bild hat die Größe, die der Kopf nennt.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const PFLICHT = ['og:type', 'og:site_name', 'og:locale', 'og:url', 'og:title', 'og:description', 'og:image',
  'og:image:type', 'og:image:width', 'og:image:height', 'og:image:alt'];

/** Breite und Höhe aus dem IHDR eines PNG. */
export function pngSize(buf) {
  if (buf.length < 24 || buf.toString('latin1', 1, 4) !== 'PNG' || buf.toString('latin1', 12, 16) !== 'IHDR') throw new Error('kein PNG');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** Alle Tags für einen Kopf. Werte kommen roh herein und werden hier maskiert. */
export function ogHead({ url, title, description, image, siteName, locale }) {
  const m = (p, c) => `<meta property="${p}" content="${esc(c)}">`;
  return [
    `<link rel="canonical" href="${esc(url)}">`,
    m('og:type', 'website'), m('og:site_name', siteName), m('og:locale', locale),
    m('og:url', url), m('og:title', title), m('og:description', description),
    m('og:image', image.url), m('og:image:type', 'image/png'),
    m('og:image:width', image.width), m('og:image:height', image.height), m('og:image:alt', image.alt),
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('\n');
}

const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Liest die Tags eines Kopfes: property → Liste der Werte. */
export function readTags(html) {
  const head = (html.match(/<head>([\s\S]*?)<\/head>/) ?? [, ''])[1];
  const tags = {};
  const add = (k, v) => (tags[k] ??= []).push(unesc(v));
  for (const m of head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)">/g)) add(m[1], m[2]);
  for (const m of head.matchAll(/<link rel="canonical" href="([^"]*)">/g)) add('canonical', m[1]);
  return tags;
}

/**
 * Länge von Titel und Beschreibung jeder Seite: Die Suche zeigt etwa 60 und 155 Zeichen. Der Bau kürzt die Kapitelseiten selbst;
 * das hier fängt jede andere Seite und jeden neuen Text ab. `ohne` wie bei pruefeOg (Seiten, die nicht in die Suche sollen).
 */
export function pruefeMeta(out, { ohne = [], titelMax = 62, beschreibungMax = 160 } = {}) {
  const errors = [];
  let n = 0;
  for (const rel of htmlFiles(out)) {
    if (ohne.some((p) => rel.startsWith(p))) continue;
    const html = readFileSync(join(out, rel), 'utf8');
    const titel = unesc((html.match(/<title>([^<]*)<\/title>/) ?? [, ''])[1]);
    const beschreibung = readTags(html).description?.[0] ?? '';
    n++;
    if (titel.length > titelMax) errors.push(`${rel}: Titel hat ${titel.length} Zeichen (höchstens ${titelMax}): ${titel}`);
    if (beschreibung.length > beschreibungMax) errors.push(`${rel}: Beschreibung hat ${beschreibung.length} Zeichen (höchstens ${beschreibungMax})`);
  }
  return { errors, n };
}

/** Datei im Baum zu einer URL der eigenen Seite, oder null, wenn sie nicht unter origin liegt. */
function fileFor(out, origin, url) {
  if (!url.startsWith(origin + '/')) return null;
  const path = decodeURIComponent(url.slice(origin.length + 1));
  return join(out, path.endsWith('/') || path === '' ? join(path, 'index.html') : path);
}

function htmlFiles(dir, rel = '') {
  return readdirSync(join(dir, rel)).flatMap((f) => {
    const r = join(rel, f);
    if (statSync(join(dir, r)).isDirectory()) return htmlFiles(dir, r);
    return f.endsWith('.html') ? [r] : [];
  });
}

/**
 * Prüft den gebauten Baum. `ohne` sind Seiten ohne Karte (die Review-Seite, nur in der Vorschau);
 * `mindestens` ist die Zahl der Seiten, die der Bau mit Karte geschrieben hat, damit die Prüfung nicht
 * grün ist, weil die Tags still verschwunden sind. Gibt die Fehler zurück, leer heißt gut.
 */
export function pruefeOg(out, origin, { ohne = [], mindestens = 1, breite = 1200, hoehe = 630 } = {}) {
  const errors = [];
  let n = 0;
  for (const rel of htmlFiles(out)) {
    if (ohne.some((p) => rel.startsWith(p))) continue;
    const tags = readTags(readFileSync(join(out, rel), 'utf8'));
    const err = (s) => errors.push(`${rel}: ${s}`);
    n++;
    for (const k of [...PFLICHT, 'canonical', 'twitter:card']) {
      if (!tags[k]) err(`${k} fehlt`);
      else if (tags[k].length > 1) err(`${k} ${tags[k].length}-mal`);
    }
    const desc = tags.description?.[0];
    if (!desc) err('<meta name="description"> fehlt');
    else if (tags['og:description'] && tags['og:description'][0] !== desc) err('og:description weicht von description ab');
    if (tags['og:url'] && tags.canonical && tags['og:url'][0] !== tags.canonical[0]) err('og:url und canonical weichen ab');
    for (const k of ['og:url', 'canonical', 'og:image']) {
      const url = tags[k]?.[0];
      if (!url) continue;
      const file = fileFor(out, origin, url);
      if (!file) err(`${k} ${url} liegt nicht unter ${origin}/`);
      else if (!existsSync(file)) err(`${k} ${url} zeigt auf keine Datei dieses Baus`);
    }
    if (tags['og:url']?.[0] && fileFor(out, origin, tags['og:url'][0]) !== join(out, rel)) err(`og:url ${tags['og:url'][0]} ist nicht diese Seite`);
    const img = tags['og:image']?.[0] && fileFor(out, origin, tags['og:image'][0]);
    if (img && existsSync(img)) {
      const { width, height } = pngSize(readFileSync(img));
      if (String(width) !== tags['og:image:width']?.[0] || String(height) !== tags['og:image:height']?.[0]) err(`Bild ist ${width}×${height}, der Kopf sagt ${tags['og:image:width']}×${tags['og:image:height']}`);
      if (width !== breite || height !== hoehe) err(`Bild ist ${width}×${height}, verlangt ${breite}×${hoehe}`);
    }
  }
  if (n < mindestens) errors.push(`nur ${n} Seiten mit Karte geprüft, gebaut wurden ${mindestens}`);
  return { errors, pages: n };
}

/**
 * Strukturierte Daten im fertigen Baum: jeder ld+json-Block ist gültiges JSON mit @context schema.org,
 * und jede URL der eigenen Seite darin (url, item, @id ohne #…) zeigt auf eine Datei dieses Baus.
 * Gibt Fehler und die Zahl der Blöcke zurück.
 */
export function pruefeJsonLd(out, origin, { mindestens = 0 } = {}) {
  const errors = [];
  let n = 0;
  for (const rel of htmlFiles(out)) {
    const html = readFileSync(join(out, rel), 'utf8');
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      n++;
      let data;
      try { data = JSON.parse(m[1]); } catch (e) { errors.push(`${rel}: JSON-LD kaputt (${e.message})`); continue; }
      if (data['@context'] !== 'https://schema.org') errors.push(`${rel}: @context fehlt`);
      const urls = [];
      const walk = (x, key) => {
        if (Array.isArray(x)) x.forEach((v) => walk(v, key));
        else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) walk(v, k);
        else if (typeof x === 'string' && ['url', 'item', '@id'].includes(key) && x.startsWith(origin)) urls.push(x.replace(/#.*$/, ''));
      };
      walk(data);
      for (const u of urls) {
        const file = fileFor(out, origin, u);
        if (!file || !existsSync(file)) errors.push(`${rel}: ${u} zeigt auf keine Seite dieses Baus`);
      }
    }
  }
  if (n < mindestens) errors.push(`nur ${n} JSON-LD-Blöcke, erwartet mindestens ${mindestens}`);
  return { errors, blocks: n };
}
