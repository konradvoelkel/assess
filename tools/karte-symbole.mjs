#!/usr/bin/env node
// Symbole der Wissenskarte (DEVELOPMENT_PLAN §3.4, Phase 2): 40 Wahrzeichen, 27 Wohnhäuser, 25 Dekor-Symbole,
// 3 Kontinent-Wunder, Schatzinsel und Bauplatz, alle aus Code (tools/karte-symbole/*.mjs). Daraus entstehen ein
// SVG-Sprite (je Symbol ein <symbol>, Farbe und Skizze) und ein Manifest (Maße, Anker, Gruppe, Fensterplätze).
// Der Bau schreibt beides nach assets/; direkt aufgerufen schreibt es einen Kontaktbogen zum Ansehen:
//   node tools/karte-symbole.mjs --kontakt <datei.svg>
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Sym, skizze } from './karte-symbole/lib.mjs';
import * as wzA from './karte-symbole/wz-mathe-ds.mjs';
import * as wzB from './karte-symbole/wz-eidl.mjs';
import * as haeuser from './karte-symbole/haeuser.mjs';
import * as dekor from './karte-symbole/dekor.mjs';
import * as wunder from './karte-symbole/wunder.mjs';

// Bauplatz für ein noch verborgenes Wahrzeichen: gestrichelte Grundraute, zwei Pflöcke (Grundfläche 3 × 3)
function bauplatz() {
  const s = new Sym('bauplatz', 130), ecken = [[0.15, 0.15], [2.85, 0.15], [2.85, 2.85], [0.15, 2.85]].map(([x, y]) => s.P(x, y));
  s.line([...ecken, ecken[0]], '#8C8068', 3, 'k', ' stroke-dasharray="10 9"');
  for (const [x, y] of [s.P(0.15, 2.85), s.P(2.85, 0.15)]) s.line([[x, y], [x, y - 16]], '#785A3C', 3);
  return s.svg();
}

const ohneText = (svg) => svg.replace(/<text[\s\S]*?<\/text>\n?/g, '');   // Text auf Symbolen zeichnet der Renderer aus i18n.js
const masse = (svg) => { const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/); return [Number(m[1]), Number(m[2])]; };

// Alle Symbole: { name, gruppe, W, H, anker, svg, skizze?, fenster? }
export function alleSymbole() {
  const liste = [];
  const add = (gruppe, { name, svg, fenster }, mitSkizze = true) => {
    const [W, H] = masse(svg);
    liste.push({ name, gruppe, W, H, anker: [W / 2, H], svg, ...(mitSkizze ? { skizze: skizze(svg) } : {}), ...(fenster ? { fenster } : {}) });
  };
  for (const s of [...wzA.symbole(), ...wzB.symbole()]) add('wahrzeichen', s);
  for (const s of haeuser.symbole()) add('haus', s);
  for (const s of dekor.symbole()) add('dekor', s);
  for (const s of wunder.symbole()) add('wunder', { ...s, svg: ohneText(s.svg) }, false);
  add('bauplatz', { name: 'bauplatz', svg: bauplatz() }, false);
  const doppelt = liste.map((s) => s.name).filter((n, i, a) => a.indexOf(n) !== i);
  if (doppelt.length) throw new Error(`karte-symbole: doppelt ${doppelt.join(', ')}`);
  return liste;
}

// Sprite: <symbol id="k-<name>"> und <symbol id="k-<name>-skizze">; Gruppen-Ids werden Klassen (sonst doppelt im Dokument)
const innen = (svg) => svg.replace(/^[\s\S]*?<svg[^>]*>\n?/, '').replace(/<\/svg>\s*$/, '').replace(/<g id="(\w+)"(\/?)>/g, '<g class="$1"$2>');
export function sprite(liste = alleSymbole()) {
  const teile = liste.flatMap((s) => [
    `<symbol id="k-${s.name}" viewBox="0 0 ${s.W} ${s.H}">${innen(s.svg)}</symbol>`,
    ...(s.skizze ? [`<symbol id="k-${s.name}-skizze" viewBox="0 0 ${s.W} ${s.H}">${innen(s.skizze)}</symbol>`] : []),
  ]);
  return `<svg xmlns="http://www.w3.org/2000/svg">\n${teile.join('\n')}\n</svg>\n`;
}
export function manifest(liste = alleSymbole()) {
  return Object.fromEntries(liste.map((s) => [s.name, { gruppe: s.gruppe, W: s.W, H: s.H, anker: s.anker, skizze: Boolean(s.skizze), ...(s.fenster ? { fenster: s.fenster.slots } : {}) }]));
}

// Kontaktbogen: je Symbol Farbe und (falls vorhanden) Skizze nebeneinander, mit Namen
export function kontaktbogen(liste = alleSymbole()) {
  const SP = 8, CW = 230, CH = 340, zeilen = Math.ceil(liste.length / SP);
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${SP * CW}" height="${zeilen * CH}" viewBox="0 0 ${SP * CW} ${zeilen * CH}" font-family="Inter, sans-serif"><rect width="100%" height="100%" fill="#DCEBF0"/>`];
  liste.forEach((s, i) => {
    const x = (i % SP) * CW, y = Math.floor(i / SP) * CH, feld = s.skizze ? CW / 2 : CW, k = Math.min(1, (feld - 10) / s.W, 290 / s.H);
    const zeig = (svg, n) => `<g transform="translate(${(x + n * feld + (feld - s.W * k) / 2).toFixed(1)},${(y + CH - 26 - s.H * k).toFixed(1)}) scale(${k.toFixed(3)})">${innen(svg)}</g>`;
    out.push(zeig(s.svg, 0), ...(s.skizze ? [zeig(s.skizze, 1)] : []));
    out.push(`<text x="${x + CW / 2}" y="${y + CH - 8}" font-size="13" text-anchor="middle" fill="#3A342C">${s.name}</text>`);
  });
  return out.join('\n') + '\n</svg>\n';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--kontakt');
  if (i < 0) { console.error('Aufruf: node tools/karte-symbole.mjs --kontakt <datei.svg>'); process.exit(2); }
  const liste = alleSymbole();
  writeFileSync(process.argv[i + 1], kontaktbogen(liste));
  console.log(`${liste.length} Symbole -> ${process.argv[i + 1]}`);
}
