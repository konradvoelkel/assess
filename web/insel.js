// Karte der Inhalte als Inselwelt (/<kurs>/karte/, DEVELOPMENT_PLAN §3.4). Zeichnet die Welt aus karte.<lang>.json
// (Geometrie, tools/karte-layout.mjs) und assets/karte-symbole.svg (Symbole, tools/karte-symbole.mjs) in ein Canvas.
// Keine Anfrage außer eigenen Dateien, kein Speicher: der Fortschritt wird nur gelesen (fortschritt.js), die Auswahl
// steht im Anker (#konzept), der Schalter Schön/Schnucklig gilt für die Sitzung (Schön auch über ?ansicht=schoen,
// so kommt man von Simpel zurück), Simpel ist die Vektorkarte unter simpel/ (web/karte.js).
//
// Zeichnen: Gelände, Wege und Gleise ändern sich nur mit dem Zoom und werden in Kacheln je Zoomstufe vorgerendert;
// Häuser, Wahrzeichen, Dekor, Schilder und Hervorhebungen kommen je Bild darüber. Symbole liegen als Path2D vor
// (aus dem Sprite gelesen, CSP-sicher ohne data:-Bilder) und werden je Zoomstufe einmal gerastert.
//
// Lernstand: Fenster je Frage nach der letzten Antwort (hell richtig, dunkel falsch, leer nie); ein Haus malt sich
// nach dem Anteil heller Fenster von unten nach oben aus; Wahrzeichen zeigen sich ab wahrzeichenSchwellen().

import { Fortschritt, today } from './fortschritt.js';
import { stand } from './stand.js';
import { P, blob, wahrzeichenSchwellen } from './karte-geo.js';
import { zeichnePlakat, FORMATE, teilenLink, prozent, dateiName, teileMitGeraet, kopiere, alsDatei, speichere } from './teilen.js';

const D = JSON.parse(document.getElementById('insel-daten').textContent);
const T = D.texte;
const tx = (k, v = {}) => T[k].replace(/\{(\w+)\}/g, (_, n) => String(v[n] ?? ''));
const huelle = document.getElementById('insel');
const bild = document.getElementById('insel-bild');
const ctx = bild.getContext('2d');
const statusEl = document.getElementById('insel-status');
const info = document.getElementById('info');
const infoInhalt = document.getElementById('info-inhalt');
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------- Lernstand ----------
let log = [];
let staende = null;
try { const f = new Fortschritt(D.kurs); log = f.log ?? []; staende = stand(D, f.past, today()); } catch { log = []; staende = null; }
const letzte = new Map(); for (const [q, r] of log) letzte.set(q, r);
const fragenJe = new Map(); for (const [id, k] of D.fragen) { if (!fragenJe.has(k)) fragenJe.set(k, []); fragenJe.get(k).push(id); }
const fensterVon = (k) => (fragenJe.get(k) ?? []).map((q) => (!letzte.has(q) ? 'leer' : letzte.get(q) === 1 ? 'hell' : 'dunkel'));
const hellVon = (k) => fensterVon(k).filter((f) => f === 'hell').length;
const fragenVon = (k) => (fragenJe.get(k) ?? []).length;

// ---------- Farben ----------
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { t = clamp(t, 0, 1); const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const grau = (c) => { const [r, g, b] = hex(c), l = (0.3 * r + 0.59 * g + 0.11 * b) / 255; return mix('#4A453C', '#F1E8D2', l); };
const FAMILIE = ['cor', 'tea', 'pur'];
const PUNKTFARBE = ['#D85A30', '#1D9E75', '#7F77DD'];

// ---------- Zustand ----------
let K = null;            // karte.<lang>.json
let SYM = new Map();     // Symbole: name -> { W, H, teile, oben }
let MAN = {};            // Manifest
let s = 1, ox = 0, oy = 0, dpr = 1, breite = 0, hoehe = 0, fitS = 1;
let schoen = false;   // Ansicht „Schön“: ohne Dekor und Bewegung; „Schnucklig“ ist alles, „Simpel“ die alte Karte
let gewaehlt = null;     // { art: 'stadt' | 'konzept', id }
let schwebe = null;      // { art, id } unter dem Zeiger (oder erstes Antippen)
const stadtVon = new Map(), hausVon = new Map(), inselVon = new Map(), kontinentVon = new Map();
const prog = { stadt: new Map(), insel: new Map(), kontinent: new Map() };
const kinder = new Map(Object.keys(D.konzepte).map((id) => [id, []]));
for (const [id, k] of Object.entries(D.konzepte)) for (const r of k.r) kinder.get(r)?.push(id);

// ---------- Symbole aus dem Sprite ----------
const zahl = (v, d = 0) => (v == null || v === '' ? d : Number(v));
function leseSprite(text) {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  for (const sym of doc.querySelectorAll('symbol')) {
    const [, , W, H] = sym.getAttribute('viewBox').split(/\s+/).map(Number);
    const teile = [];
    for (const el of sym.querySelectorAll('path, circle, ellipse, polygon')) {
      const a = (n) => el.getAttribute(n);
      let p;
      if (el.tagName === 'path') p = new Path2D(a('d'));
      else if (el.tagName === 'circle') { p = new Path2D(); p.arc(zahl(a('cx')), zahl(a('cy')), zahl(a('r')), 0, Math.PI * 2); }
      else if (el.tagName === 'ellipse') { p = new Path2D(); p.ellipse(zahl(a('cx')), zahl(a('cy')), zahl(a('rx')), zahl(a('ry')), 0, 0, Math.PI * 2); }
      else p = new Path2D('M' + a('points').trim().split(/\s+/).join(' L') + ' Z');
      const dash = a('stroke-dasharray');
      teile.push({ p, fill: a('fill') ?? '#000', stroke: a('stroke'), sw: zahl(a('stroke-width'), 1), dash: dash ? dash.split(/[\s,]+/).map(Number) : null, op: zahl(a('opacity'), 1), cap: a('stroke-linecap') ?? 'butt', join: a('stroke-linejoin') ?? 'miter' });
    }
    SYM.set(sym.id.slice(2), { W, H, teile, oben: null });
  }
}
function maleSymbol(c, sym) {
  for (const t of sym.teile) {
    c.globalAlpha = t.op;
    if (t.fill && t.fill !== 'none') { c.fillStyle = t.fill; c.fill(t.p); }
    if (t.stroke && t.stroke !== 'none' && t.sw > 0) { c.lineWidth = t.sw; c.strokeStyle = t.stroke; c.lineCap = t.cap; c.lineJoin = t.join; c.setLineDash(t.dash ?? []); c.stroke(t.p); }
  }
  c.globalAlpha = 1; c.setLineDash([]);
}
// Oberkante des Inhalts (für das Ausmalen von unten): einmal klein rastern und die erste deckende Zeile suchen
function oben(name) {
  const sym = SYM.get(name); if (sym.oben != null) return sym.oben;
  const k = 0.25, c = document.createElement('canvas'); c.width = Math.ceil(sym.W * k); c.height = Math.ceil(sym.H * k);
  const g = c.getContext('2d'); g.scale(k, k); maleSymbol(g, sym);
  const px = g.getImageData(0, 0, c.width, c.height).data; let y = 0;
  outer: for (; y < c.height; y++) for (let x = 0; x < c.width; x++) if (px[(y * c.width + x) * 4 + 3] > 20) break outer;
  sym.oben = y / k; return sym.oben;
}
// Raster je Symbol und Zoomstufe (halbe Oktaven), mit Obergrenze für den Speicher
const raster = new Map(); let rasterBytes = 0; const RASTER_MAX = 96e6;
function rasterVon(name, k) {
  const kb = 2 ** (Math.ceil(Math.log2(k) * 2) / 2), key = `${name}|${kb}`;
  let r = raster.get(key);
  if (r) { raster.delete(key); raster.set(key, r); return r; }
  const sym = SYM.get(name), c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(sym.W * kb)); c.height = Math.max(1, Math.ceil(sym.H * kb));
  const g = c.getContext('2d'); g.scale(kb, kb); maleSymbol(g, sym);
  r = { c, kb }; raster.set(key, r); rasterBytes += c.width * c.height * 4;
  for (const [k2, v] of raster) { if (rasterBytes <= RASTER_MAX) break; raster.delete(k2); rasterBytes -= v.c.width * v.c.height * 4; }
  return r;
}

// ---------- Kamera ----------
const zuSchirm = (p) => [p[0] * s + ox, p[1] * s + oy];
const zuKarte = (x, y) => [(x - ox) / s, (y - oy) / s];
function groesse() {
  const r = huelle.getBoundingClientRect(); breite = r.width; hoehe = r.height; dpr = Math.min(2, devicePixelRatio || 1);
  bild.width = Math.round(breite * dpr); bild.height = Math.round(hoehe * dpr);
  if (K) { const h = K.huelle; fitS = Math.min(breite / (h.x1 - h.x0), hoehe / (h.y1 - h.y0)); }
}
// Verschiebung so begrenzen, dass mindestens ein Viertel der Welt im Bild bleibt
function grenzen(sv, x, y) {
  const h = K.huelle, w = (h.x1 - h.x0) * sv, hh = (h.y1 - h.y0) * sv, rx = Math.min(w, breite) * 0.25, ry = Math.min(hh, hoehe) * 0.25;
  return [clamp(x, rx - h.x1 * sv, breite - rx - h.x0 * sv), clamp(y, ry - h.y1 * sv, hoehe - ry - h.y0 * sv)];
}
function begrenzen() { [ox, oy] = grenzen(s, ox, oy); }
const minS = () => fitS * 0.7, maxS = () => 3;
// Jede Eingabe hält einen laufenden Flug an; sonst überschreibt der Flug im nächsten Bild, was der Finger tut, und die
// Karte springt
function zoomUm(f, x, y) { flug = null; const ns = clamp(s * f, minS(), maxS()), k = ns / s; ox = x - (x - ox) * k; oy = y - (y - oy) * k; s = ns; begrenzen(); neu(); }
function ganz() { flug = null; const h = K.huelle; s = fitS; ox = (breite - (h.x1 + h.x0) * s) / 2; oy = (hoehe - (h.y1 + h.y0) * s) / 2; neu(); }
let flug = null;
function fliege(mx, my, ns) {
  ns = clamp(ns, minS(), maxS());
  // Ziel in die Mitte des freien Teils: neben die Tafel (breit, Tafel links) oder darüber (schmal, Tafel unten)
  let links = 0, frei = hoehe;
  if (!info.hidden) { const t = info.getBoundingClientRect(), h = huelle.getBoundingClientRect(); if (breite > 700) links = t.right - h.left; else frei = clamp(t.top - h.top, hoehe * 0.35, hoehe); }
  // Ziel schon begrenzt, damit der Flug nicht am Ende noch einmal ruckt
  const [zx, zy] = grenzen(ns, links + (breite - links) / 2 - mx * ns, frei / 2 - my * ns), ziel = { s: ns, ox: zx, oy: zy };
  if (ruhig) { ({ s, ox, oy } = ziel); neu(); return; }
  flug = { von: { s, ox, oy }, ziel, t0: performance.now() }; neu();
}

// ---------- Gelände in Kacheln ----------
const KACHEL = 512;
const kacheln = new Map(); let kachelStufe = null;
function stufeVon(sv) { return 2 ** (Math.round(Math.log2(sv) * 2) / 2); }
function malGelaende(c, sb) {
  // Meer mit Wellen (über die ganze Kachel)
  const linie = (pts, farbe, w, dash) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = farbe; c.lineWidth = w; c.setLineDash(dash ?? []); c.stroke(); c.setLineDash([]); };
  const flaeche = (pts, fill, stroke, w) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
  const W = (pts, z = 0) => pts.map(([x, y]) => P(x, y, z));
  // Lagune: Säume je Kontinent, erst die Ränder, dann die Flächen darüber (Vereinigung)
  for (const k of K.kontinente) {
    const pr = prog.kontinent.get(k.id) ?? 0, saeume = k.inseln.map((id) => { const i = inselVon.get(id); return W(blob(i.at[0], i.at[1], i.saum[0], i.saum[1], i.id.length * 3)); });
    for (const h of saeume) flaeche(h, null, mix('#B9C6C9', '#9AD9EA', pr), 6);
    for (const h of saeume) flaeche(h, mix('#E8EFF0', '#82CCE0', pr));
  }
  for (const i of K.inseln) {
    const pp = Math.min(1, (prog.insel.get(i.id) ?? 0) * 1.15), sd = i.seed;
    flaeche(W(blob(i.at[0], i.at[1], i.ra * 1.1, i.rb * 1.1, sd), -1), null, '#FBF8EE', 5);
    flaeche(W(blob(i.at[0], i.at[1], i.ra * 1.05, i.rb * 1.05, sd), -2), mix('#E4DCC6', '#EBDAA2', pp), mix('#8E8574', '#C9B073', pp), 1.5);
    flaeche(W(blob(i.at[0], i.at[1], i.ra, i.rb, sd), -7), mix('#CFC7B2', '#4D8E34', pp));
    flaeche(W(blob(i.at[0], i.at[1], i.ra, i.rb, sd)), mix('#F4ECD7', '#86C455', pp), mix('#8E8574', '#5E9C3A', pp), 2);
  }
  for (const st of K.staedte) { const pr = prog.stadt.get(st.k) ?? 0; flaeche(W(st.flaeche, 0.4), mix('#EFE6CE', '#A9D468', pr), mix('#C9BEA6', '#9CC860', pr), 1); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const w of K.stadtwege) linie(W(w.pts, 0.6), '#DDC488', 3.2);
  // Fähren und Schiffsrouten gestrichelt
  for (const v of K.verbindungen) {
    const tt = Math.min(1, Math.max(prog.insel.get(v.a) ?? 0, prog.insel.get(v.b) ?? 0) * 1.15);
    if (v.art === 'faehre') linie(W(v.pts), mix('#A8A08E', '#4F86A8', tt), 3, [10, 8]);
    if (v.art === 'schiff') linie(W(v.pts), mix('#B9C6C9', '#8A99A1', tt), 3.5, [12, 9]);
  }
  // Gleise: Schwellen über alle Strecken entdoppelt, darüber zwei Schienen
  const schw = new Map();
  for (const e of K.netz.kanten) {
    if (e.art !== 'gleis') continue;
    const pts = e.pts, nrm = pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
    c.beginPath();
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let t = (6 - acc % 6) % 6; t < L; t += 6) {
        const x = a[0] + (b[0] - a[0]) * t / L, y = a[1] + (b[1] - a[1]) * t / L, gx = Math.round(x / 4), gy = Math.round(y / 4);
        let da = false; for (let dx = -1; dx <= 1 && !da; dx++) for (let dy = -1; dy <= 1 && !da; dy++) { const o = schw.get(`${gx + dx},${gy + dy}`); if (o && Math.hypot(o[0] - x, o[1] - y) < 4.5) da = true; }
        if (da) continue; schw.set(`${gx},${gy}`, [x, y]);
        const [n0, n1] = nrm[i], p0 = P(x + n0 * 4.5, y + n1 * 4.5), p1 = P(x - n0 * 4.5, y - n1 * 4.5); c.moveTo(...p0); c.lineTo(...p1);
      }
      acc += L;
    }
    c.strokeStyle = '#8B7D68'; c.lineWidth = 1.6; c.stroke();
    linie(pts.map((q, i) => P(q[0] + nrm[i][0] * 2.2, q[1] + nrm[i][1] * 2.2)), '#5A5348', 1.1);
    linie(pts.map((q, i) => P(q[0] - nrm[i][0] * 2.2, q[1] - nrm[i][1] * 2.2)), '#4A4A48', 1.1);
  }
  // Brücken: Pfeiler, Deck mit Planken, Geländer
  for (const v of K.verbindungen) {
    if (v.art !== 'bruecke') continue;
    const tt = Math.min(1, Math.max(prog.insel.get(v.a) ?? 0, prog.insel.get(v.b) ?? 0) * 1.15), Kf = (col) => mix(grau(col), col, tt);
    const [a, b] = v.pts, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * 7, ny = ux * 7;
    for (const t of [0.15, 0.38, 0.62, 0.85]) { const p = [a[0] + dx * t, a[1] + dy * t]; linie([P(p[0] + nx, p[1] + ny, 6), P(p[0] + nx, p[1] + ny, 0)], Kf('#6B4F2A'), 3.2); }
    linie([P(a[0] - nx, a[1] - ny, 12), P(b[0] - nx, b[1] - ny, 12)], Kf('#8B6A3A'), 1.4);
    flaeche([P(a[0] - nx, a[1] - ny, 6), P(b[0] - nx, b[1] - ny, 6), P(b[0] + nx, b[1] + ny, 6), P(a[0] + nx, a[1] + ny, 6)], Kf('#C9A66B'), Kf('#7A5B2E'), 0.8);
    c.beginPath(); for (let t = 5; t < L; t += 6) { const p = [a[0] + ux * t, a[1] + uy * t]; c.moveTo(...P(p[0] - nx, p[1] - ny, 6)); c.lineTo(...P(p[0] + nx, p[1] + ny, 6)); } c.strokeStyle = Kf('#A5844E'); c.lineWidth = 0.8; c.stroke();
    linie([P(a[0] + nx, a[1] + ny, 12), P(b[0] + nx, b[1] + ny, 12)], Kf('#8B6A3A'), 1.4);
  }
  // Bahnsteige
  for (const st of K.staedte) {
    const n = st.bahnhof && K.netz.knoten[st.bahnhof]; if (!n) continue;
    flaeche([P(n[0] - 6, n[1] - 6, 1.5), P(n[0] + 6, n[1] - 6, 1.5), P(n[0] + 6, n[1] + 6, 1.5), P(n[0] - 6, n[1] + 6, 1.5)], '#C9BCA0', '#6E6656', 0.8);
  }
}
function kachel(stufe, i, j) {
  const key = `${stufe}|${i}|${j}`;
  let k = kacheln.get(key); if (k) return k;
  const c = document.createElement('canvas'); c.width = KACHEL; c.height = KACHEL;
  const g = c.getContext('2d'), sk = stufe * dpr;
  g.fillStyle = '#BFDDEA'; g.fillRect(0, 0, KACHEL, KACHEL);
  // Wellen: je Feld von 150 Kartenpunkten ein Bogen, Lage aus den Feldkoordinaten
  g.setTransform(sk, 0, 0, sk, -i * KACHEL, -j * KACHEL);
  const x0 = (i * KACHEL) / sk, y0 = (j * KACHEL) / sk, x1 = x0 + KACHEL / sk, y1 = y0 + KACHEL / sk, F = 150;
  g.strokeStyle = '#A9C3CC'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath();
  for (let fx = Math.floor(x0 / F) - 1; fx <= x1 / F; fx++) for (let fy = Math.floor(y0 / F) - 1; fy <= y1 / F; fy++) {
    const h = Math.sin(fx * 12.9898 + fy * 78.233) * 43758.5453, rx = h - Math.floor(h), h2 = Math.sin(fx * 39.3468 + fy * 11.135) * 24634.6345, ry = h2 - Math.floor(h2);
    const x = (fx + rx) * F, y = (fy + ry) * F; g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 6, x + 12, y); g.quadraticCurveTo(x + 18, y + 6, x + 24, y);
  }
  g.stroke();
  malGelaende(g, stufe);
  kacheln.set(key, c);
  if (kacheln.size > 120) kacheln.delete(kacheln.keys().next().value);
  return c;
}

// ---------- Szene je Bild ----------
const GROESSE = { wahrzeichen: 0.5, haus: 100 / 128 / 1.8, dekor: 0.6, bauplatz: 0.5, wunder: 0.48, schatz: 0.71 };
function zeichneSymbol(name, ax, ay, g, { anteil = 1, alpha = 1, spiegeln = false, anker = 1 } = {}) {
  const sym = SYM.get(name); if (!sym) return null;
  const k = s * g * dpr, [sx, sy] = zuSchirm([ax, ay]), dx = sx * dpr - (sym.W / 2) * k, dy = sy * dpr - sym.H * anker * k;
  if (dx > bild.width || dy > bild.height || dx + sym.W * k < 0 || dy + sym.H * k < 0) return null;
  const mal = (n) => { const r = rasterVon(n, k); if (spiegeln) { ctx.save(); ctx.translate(dx + sym.W * k, dy); ctx.scale(-1, 1); ctx.drawImage(r.c, 0, 0, sym.W * k, sym.H * k); ctx.restore(); } else ctx.drawImage(r.c, dx, dy, sym.W * k, sym.H * k); };
  ctx.globalAlpha = alpha;
  const skizze = SYM.has(name + '-skizze');
  if (!skizze || anteil >= 1) mal(name);
  else if (anteil <= 0) mal(name + '-skizze');
  else {
    // von unten nach oben ausmalen, wie ein Bau, der wächst: gezackte Kante bei der Höhe des Anteils
    mal(name + '-skizze');
    const top = dy + oben(name) * k, bot = dy + sym.H * k, kante = bot - anteil * (bot - top), z = 7 * k;
    ctx.save(); ctx.beginPath(); ctx.moveTo(dx, bot + 2);
    for (let x = 0, n = 0; x <= sym.W * k + z; x += z, n++) ctx.lineTo(dx + x, kante + (n % 2 ? -4 : 4) * k);
    ctx.lineTo(dx + sym.W * k + z, bot + 2); ctx.closePath(); ctx.clip(); mal(name); ctx.restore();
  }
  ctx.globalAlpha = 1;
  return { dx, dy, k, sym };
}
const FENSTERFARBE = { hell: ['#FFE27A', '#96702A'], dunkel: ['#5B6E80', '#3E4A56'], leer: ['#ECE5D2', '#605848'] };
function hausName(h) {
  const n = fragenVon(h.id), fl = n <= 4 ? 1 : n <= 8 ? 2 : 3, fam = FAMILIE[K.kontinente.findIndex((k) => k.id === kontinentVon.get(stadtVon.get(h.k).insel)) % 3];
  return `haus-${fam}-${fl}-${h.dach}`;
}
const hausAnker = (h) => P(h.at[0] + 11, h.at[1] + 11);
const wzAnker = (st) => P(st.wahrzeichen.at[0], st.wahrzeichen.at[1]);
function wahrzeichenStand(st) {
  const ids = Object.keys(D.konzepte).filter((id) => D.konzepte[id].c === st.k), n = ids.reduce((a, id) => a + fragenVon(id), 0), hell = ids.reduce((a, id) => a + hellVon(id), 0);
  const [ab, voll] = wahrzeichenSchwellen(n);
  return { n, hell, ab, voll, sichtbar: hell >= ab, anteil: hell < ab ? 0 : Math.min(1, (hell - ab) / Math.max(1, voll - ab)) };
}
// Lernstand an einem Kartenpunkt: Stand der nächsten Stadt
function lebendig(mx, my) { let best = Infinity, pr = 0; for (const st of K.staedte) { const m = P(...st.at), d = (m[0] - mx) ** 2 + (m[1] - my) ** 2; if (d < best) { best = d; pr = prog.stadt.get(st.k) ?? 0; } } return pr; }

function szene() {
  const items = [];
  for (const h of K.haeuser) { const a = hausAnker(h); items.push({ key: h.at[0] + h.at[1], art: 'haus', h, a }); }
  for (const st of K.staedte) { const a = wzAnker(st); items.push({ key: st.wahrzeichen.at[0] + st.wahrzeichen.at[1] - 1, art: 'wz', st, a }); }
  if (!schoen) {
    for (const d of K.dekor) {
      const m = P(...d.at);
      if (d.wasser) { const pr = prog.kontinent.get(d.wasser) ?? 0; if (d.t < pr || (d.art === 'tentakel' && pr > d.t)) items.push({ key: -1e5 + m[0] / 10, art: 'dekor', name: d.art, a: m, g: GROESSE.dekor * d.s }); continue; }
      const loc = lebendig(...m);
      if (d.t < loc * 1.1) items.push({ key: d.at[0] + d.at[1], art: 'dekor', name: d.art, a: m, g: GROESSE.dekor * d.s });
      else if (d.blass && loc < 0.3) items.push({ key: d.at[0] + d.at[1], art: 'dekor', name: d.art + '-skizze', a: m, g: GROESSE.dekor * d.s, alpha: 0.55 });
    }
    for (const v of K.verbindungen) {
      const pa = prog.insel.get(v.a) ?? 0, pb = prog.insel.get(v.b) ?? 0;
      if (v.art === 'schiff' && Math.min(pa, pb) > 0.25) {
        let L = 0; for (let i = 1; i < v.pts.length; i++) L += Math.hypot(...[0, 1].map((j) => P(...v.pts[i])[j] - P(...v.pts[i - 1])[j]));
        for (const t of L < 300 ? [0.5] : [0.28, 0.72]) {
          const i = Math.round(t * (v.pts.length - 1)), a = P(...v.pts[i]), b = P(...v.pts[Math.min(v.pts.length - 1, i + 1)]);
          items.push({ key: -1e5 + a[0] / 10, art: 'dekor', name: 'schiff', a, g: 0.6, spiegeln: (b[0] < a[0]) !== (t > 0.5) });
        }
      }
      if (v.art === 'faehre' && Math.max(pa, pb) * 1.15 > 0.25) { const m = P((v.pts[0][0] + v.pts[1][0]) / 2, (v.pts[0][1] + v.pts[1][1]) / 2); items.push({ key: -1e5, art: 'dekor', name: 'ruderboot', a: m, g: 0.5 }); }
    }
    // Easter Eggs: ganz gelernter Kontinent -> Wunder, alle -> Schatzinsel. Nur Deko, nirgends erwähnt.
    const fertig = (kid) => K.inseln.filter((i) => i.kontinent === kid).every((i) => i.kapitel.every((ch) => Object.keys(D.konzepte).filter((id) => D.konzepte[id].c === ch).every((id) => fragenVon(id) > 0 && hellVon(id) === fragenVon(id))));
    const alle = K.kontinente.every((k) => fertig(k.id));
    for (const w of K.plaetze) {
      if (w.art === 'wunder' ? !fertig(w.id) : !alle) continue;
      items.push({ key: w.at[0] + w.at[1], art: w.art, name: w.art === 'schatz' ? 'wunder-schatz' : `wunder-${w.id}`, a: P(...w.at), g: w.art === 'schatz' ? GROESSE.schatz : GROESSE.wunder });
    }
  }
  items.sort((a, b) => a.key - b.key);
  return items;
}
let SZENE = [];

// ---------- Zeichnen ----------
let geplant = false, laeuft = false;
function neu() { if (!geplant) { geplant = true; requestAnimationFrame(male); } }
function male(jetzt) {
  geplant = false;
  if (flug) {
    const u = Math.min(1, (jetzt - flug.t0) / 380), e = 1 - (1 - u) ** 3, { von, ziel } = flug;
    s = von.s + (ziel.s - von.s) * e; ox = von.ox + (ziel.ox - von.ox) * e; oy = von.oy + (ziel.oy - von.oy) * e;
    if (u >= 1) { flug = null; begrenzen(); }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Gelände aus Kacheln der nächsten Zoomstufe
  const stufe = stufeVon(s), f = s / stufe;
  if (stufe !== kachelStufe) kachelStufe = stufe;
  const g0x = Math.floor((-ox * dpr) / f / KACHEL), g0y = Math.floor((-oy * dpr) / f / KACHEL);
  const g1x = Math.floor(((breite - ox) * dpr) / f / KACHEL), g1y = Math.floor(((hoehe - oy) * dpr) / f / KACHEL);
  for (let i = g0x; i <= g1x; i++) for (let j = g0y; j <= g1y; j++) ctx.drawImage(kachel(stufe, i, j), ox * dpr + i * KACHEL * f, oy * dpr + j * KACHEL * f, KACHEL * f + 0.5, KACHEL * f + 0.5);
  // Symbole in Tiefenreihenfolge
  const auswahl = markierte();
  for (const it of SZENE) {
    if (it.art === 'haus') {
      const name = hausName(it.h), n = fragenVon(it.h.id), fen = fensterVon(it.h.id), anteil = n ? fen.filter((x) => x === 'hell').length / n : 0;
      const r = zeichneSymbol(name, ...it.a, GROESSE.haus, { anteil });
      if (r && r.k * 4 > 1.2) {
        const slots = MAN[name]?.fenster ?? [];
        slots.slice(0, n).forEach((poly, i) => { const [fill, stroke] = FENSTERFARBE[fen[i]]; ctx.beginPath(); poly.forEach(([u, v], j) => (j ? ctx.lineTo(r.dx + u * r.k, r.dy + v * r.k) : ctx.moveTo(r.dx + u * r.k, r.dy + v * r.k))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = Math.max(0.5, r.k); ctx.strokeStyle = stroke; ctx.stroke(); });
      }
      if (auswahl.haus.has(it.h.id)) markiereHaus(it, auswahl.haus.get(it.h.id));
    } else if (it.art === 'wz') {
      const w = wahrzeichenStand(it.st);
      zeichneSymbol(w.sichtbar ? it.st.wahrzeichen.name : 'bauplatz', ...it.a, w.sichtbar ? GROESSE.wahrzeichen : GROESSE.bauplatz, { anteil: w.anteil });
    } else if (it.art === 'schatz') {
      const r = zeichneSymbol(it.name, ...it.a, it.g, { anker: 0.86 });
      if (r) { ctx.font = `700 ${19 * r.k}px ${getComputedStyle(document.body).fontFamily}`; ctx.fillStyle = '#8F4A33'; ctx.textAlign = 'center'; ctx.fillText(T.inselGlueckwunsch, r.dx + 180 * r.k, r.dy + 109 * r.k); }
    } else if (it.art === 'wunder') zeichneSymbol(it.name, ...it.a, it.g, { anker: 0.86 });
    else zeichneSymbol(it.name, ...it.a, it.g, { alpha: it.alpha ?? 1, spiegeln: it.spiegeln });
  }
  // Stadt unter dem Finger oder gewählt: umranden, damit schon das erste Antippen sichtbar antwortet
  for (const [z, voll] of [[schwebe, false], [gewaehlt, true]]) {
    const st = z?.art === 'stadt' ? stadtVon.get(z.id) : null; if (!st) continue;
    ctx.beginPath(); st.flaeche.forEach((p, i) => { const [x, y] = zuSchirm(P(...p)); i ? ctx.lineTo(x * dpr, y * dpr) : ctx.moveTo(x * dpr, y * dpr); }); ctx.closePath();
    ctx.fillStyle = 'rgba(255,236,150,.18)'; ctx.fill(); ctx.setLineDash(voll ? [] : [8 * dpr, 6 * dpr]); ctx.strokeStyle = '#3A342C'; ctx.lineWidth = 3 * dpr; ctx.stroke(); ctx.setLineDash([]);
  }
  zeichneWege(jetzt);
  zeichneSchilder();
  if (flug || laeuft) neu();
}

// ---------- Schilder (semantischer Zoom, Schrift am Schirm konstant) ----------
function zeichneSchilder() {
  const fam = getComputedStyle(document.body).fontFamily;
  const schrift = (px, w = 700) => { ctx.font = `${w} ${px * dpr}px ${fam}`; };
  const halo = (t, x, y, px, farbe = '#2A3F2C', w = 700) => { schrift(px, w); ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.3 * dpr; ctx.strokeStyle = '#FBF6E8'; ctx.strokeText(t, x * dpr, y * dpr); ctx.fillStyle = farbe; ctx.fillText(t, x * dpr, y * dpr); };
  ctx.textBaseline = 'alphabetic';
  // ganz fern nur Kontinente (kleine Bildschirme), dann Inseln dazu, nah die Städte
  if (s < 0.45) for (const k of K.kontinente) { const [x, y] = zuSchirm([k.schild.x, k.schild.y]); halo(k.titel, x, y, clamp(42 * s * 1.4, 12, 26), '#3A342C', 800); }
  if (s >= 0.11 && s < 0.9) for (const i of K.inseln) { const [x, y] = zuSchirm([i.schild.x, i.schild.y]); halo(i.titel, x, y, clamp(26 * s * 1.3, 11, 18)); }
  if (s >= 0.3) for (const st of K.staedte) {
    const sch = st.schild, pr = prog.stadt.get(st.k) ?? 0, punkte = Math.round(pr * 5);
    if (s >= 0.85) {
      // Schild wie im Layout (mit der Karte skaliert), Leitlinie zur vorderen Spitze der Stadt, fünf Punkte
      const [x, y] = zuSchirm([sch.x, sch.y]), [ax, ay] = zuSchirm([sch.ax, sch.ay]), w = sch.w * s, h = sch.h * s, d = dpr;
      ctx.strokeStyle = '#3A342C'; ctx.lineWidth = 0.8 * d; ctx.beginPath(); ctx.moveTo(ax * d, ay * d); ctx.lineTo(clamp(ax, x + 8, x + w - 8) * d, y * d); ctx.stroke();
      ctx.fillStyle = 'rgba(251,246,232,.96)'; ctx.strokeStyle = '#9B8F78'; ctx.lineWidth = 0.9 * d; ctx.beginPath(); ctx.roundRect(x * d, y * d, w * d, h * d, 5 * s * d); ctx.fill(); ctx.stroke();
      schrift(11 * s, 600); ctx.fillStyle = '#3A342C'; ctx.textAlign = 'center'; ctx.fillText(sch.text, (x + w / 2) * d, (y + 13 * s) * d);
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc((x + w / 2 - 24 * s + i * 12 * s) * d, (y + 23 * s) * d, 3.2 * s * d, 0, Math.PI * 2); ctx.fillStyle = i < punkte ? '#4E9A3F' : 'rgba(0,0,0,0)'; ctx.fill(); ctx.strokeStyle = i < punkte ? '#2F6B26' : '#8AA0B0'; ctx.lineWidth = 0.9 * s * d; ctx.stroke(); }
    } else {
      const [x, y] = zuSchirm(P(st.at[0] + st.U / 2, st.at[1] + st.V / 2)); halo(sch.text, x, y + 14, 11, '#3A342C', 600);
    }
  }
  if (s >= 1.6) for (const h of K.haeuser) { const [x, y] = zuSchirm(hausAnker(h)); halo(textVon(h.id), x, y + 11, 10, '#3A342C', 500); }
}
const textCache = new Map();
function textVon(id) { if (!textCache.has(id)) { const e = document.createElement('div'); e.innerHTML = D.konzepte[id].l; e.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); const t = e.textContent.trim(); textCache.set(id, t.length > 28 ? t.slice(0, 27) + '…' : t); } return textCache.get(id); }

// ---------- Auswahl, Wege, Hervorhebung ----------
// Netz: Adjazenz mit Länge; Weg zwischen zwei Bahnhöfen nach Dijkstra, als Abschnitte gleicher Art in Fahrtrichtung
let ADJ = new Map();
function netzVorbereiten() {
  ADJ = new Map();
  K.netz.kanten.forEach((e, i) => { let L = 0; for (let j = 1; j < e.pts.length; j++) L += Math.hypot(e.pts[j][0] - e.pts[j - 1][0], e.pts[j][1] - e.pts[j - 1][1]); for (const [u, v] of [[e.a, e.b], [e.b, e.a]]) { if (!ADJ.has(u)) ADJ.set(u, []); ADJ.get(u).push([v, i, L]); } });
}
const wegCache = new Map();
function weg(a, b) {
  const key = a + '|' + b; if (wegCache.has(key)) return wegCache.get(key);
  const dist = new Map([[a, 0]]), prev = new Map(), offen = new Set([a]);
  while (offen.size) { let u = null; for (const x of offen) if (u === null || dist.get(x) < dist.get(u)) u = x; offen.delete(u); if (u === b) break; for (const [v, i, L] of ADJ.get(u) ?? []) { const nd = dist.get(u) + L; if (nd < (dist.get(v) ?? Infinity)) { dist.set(v, nd); prev.set(v, [u, i]); offen.add(v); } } }
  let ab = null;
  if (prev.has(b)) {
    const rev = []; for (let v = b; v !== a;) { const [u, i] = prev.get(v), e = K.netz.kanten[i]; rev.push({ pts: e.a === u ? e.pts : [...e.pts].reverse(), art: e.art }); v = u; }
    ab = []; for (const x of rev.reverse()) { const l = ab[ab.length - 1]; if (l && l.art === x.art) l.pts = [...l.pts, ...x.pts.slice(1)]; else ab.push({ pts: [...x.pts], art: x.art }); }
  }
  wegCache.set(key, ab); return ab;
}
const huelleVon = (id, next) => { const seen = new Set(), st = [...next(id)]; while (st.length) { const x = st.pop(); if (seen.has(x)) continue; seen.add(x); st.push(...next(x)); } return seen; };
// Was gerade hervorgehoben ist: schwebend vor gewählt; bei gewähltem Konzept auch transitive Voraussetzungen/Nachfolger
function markierte() {
  const haus = new Map(), wege = [];
  const ziel = schwebe ?? gewaehlt;
  if (!ziel) return { haus, wege };
  const fuss = (id) => P(...(hausVon.get(id)?.at ?? [0, 0]).map((v) => v + 11));
  const bezug = (x, y, art) => {
    const A = D.konzepte[x], B = D.konzepte[y], sa = stadtVon.get(A.c)?.bahnhof, sb = stadtVon.get(B.c)?.bahnhof;
    if (A.c === B.c) { const a = fuss(x), b = fuss(y); wege.push({ art, teile: [{ pts: [a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 20], b], art: 'fuss' }] }); return; }
    const w = sa && sb ? weg(sa, sb) : null; if (!w) return;
    const n = (k) => P(...K.netz.knoten[k]);
    wege.push({ art, teile: [{ pts: [fuss(x), n(sa)], art: 'fuss' }, ...w.map((t) => ({ pts: t.pts.map((p) => P(...p)), art: t.art === 'gleis' ? 'gleis' : 'wasser' })), { pts: [n(sb), fuss(y)], art: 'fuss' }] });
  };
  if (ziel.art === 'konzept') {
    const id = ziel.id;
    if (gewaehlt?.art === 'konzept' && gewaehlt.id === id) {
      for (const x of huelleVon(id, (k) => D.konzepte[k].r)) haus.set(x, 'tvor');
      for (const x of huelleVon(id, (k) => kinder.get(k))) haus.set(x, 'tnach');
    }
    for (const r of D.konzepte[id].r) { haus.set(r, 'vor'); bezug(r, id, 'vor'); }
    for (const k of kinder.get(id)) { haus.set(k, 'nach'); bezug(id, k, 'nach'); }
    haus.set(id, 'ich');
  } else {
    // Stadt: Wege zu den Kapiteln, auf die sie aufbaut, und zu denen, die auf ihr aufbauen
    const st = stadtVon.get(ziel.id), fern = new Map();
    for (const [id, k] of Object.entries(D.konzepte)) {
      if (k.c !== ziel.id) continue;
      for (const r of k.r) if (D.konzepte[r].c !== ziel.id) fern.set(`${D.konzepte[r].c}>`, 'vor');
      for (const c of kinder.get(id)) if (D.konzepte[c].c !== ziel.id) fern.set(`>${D.konzepte[c].c}`, 'nach');
    }
    for (const [key, art] of fern) {
      const andere = stadtVon.get(key.replace(/>/g, '')), [a, b] = art === 'vor' ? [andere, st] : [st, andere];
      const w = a?.bahnhof && b?.bahnhof ? weg(a.bahnhof, b.bahnhof) : null; if (w) wege.push({ art, teile: w.map((t) => ({ pts: t.pts.map((p) => P(...p)), art: t.art === 'gleis' ? 'gleis' : 'wasser' })) });
    }
  }
  return { haus, wege };
}
const HFARBE = { vor: '#6D5FC8', nach: '#E08A4C', tvor: 'rgba(109,95,200,.7)', tnach: 'rgba(224,138,76,.75)', ich: '#3A342C' };
function markiereHaus(it, art) {
  const name = hausName(it.h), sym = SYM.get(name), g = GROESSE.haus, [ax, ay] = it.a, w = (sym.W / 2) * g, h = sym.H * g, o = oben(name) * g;
  const pts = [[ax, ay], [ax + w, ay - w / 2], [ax + w, ay - h + o + w / 2], [ax, ay - h + o], [ax - w, ay - h + o + w / 2], [ax - w, ay - w / 2]].map((p) => zuSchirm(p));
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * dpr, y * dpr) : ctx.moveTo(x * dpr, y * dpr))); ctx.closePath();
  const t = art.startsWith('t');
  ctx.fillStyle = art === 'ich' ? 'rgba(255,226,122,.35)' : art.endsWith('vor') ? `rgba(109,95,200,${t ? 0.16 : 0.24})` : `rgba(224,138,76,${t ? 0.18 : 0.26})`;
  ctx.fill(); ctx.strokeStyle = HFARBE[art]; ctx.lineWidth = (t ? 1.5 : 3) * dpr; ctx.stroke();
}
// Wege mit kleinen Fahrzeugen: immer von der Voraussetzung zu dem, was darauf aufbaut; Bewegung nur, wo gelernt wurde
const TEMPO = { gleis: 67, wasser: 39, fuss: 16 };   // Kartenpunkte je Sekunde
function zeichneWege(jetzt) {
  const { wege } = markierte(); laeuft = false;
  if (!wege.length) return;
  const d = dpr;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const w of wege) for (const t of w.teile) {
    const pts = t.pts.map((p) => zuSchirm(p));
    const pfad = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * d, y * d) : ctx.moveTo(x * d, y * d))); };
    pfad(); ctx.setLineDash(t.art === 'fuss' ? [3 * d, 5 * d] : []); ctx.strokeStyle = 'rgba(251,246,232,.9)'; ctx.lineWidth = (t.art === 'fuss' ? 5 : 8) * d; ctx.stroke();
    pfad(); ctx.strokeStyle = HFARBE[w.art]; ctx.lineWidth = (t.art === 'fuss' ? 2.5 : 4) * d; ctx.stroke(); ctx.setLineDash([]);
    if (!ruhig && !schoen) laeuft = fahrzeuge(t, w.art, jetzt) || laeuft;
  }
}
function fahrzeuge(t, art, jetzt) {
  // in belebte Abschnitte zerlegen: Lernstand der nächsten Stadt je Punkt; unter 0,12 fährt dort nichts
  const runs = []; let cur = null;
  for (const p of t.pts) { const v = lebendig(...p); if (v >= 0.12) { if (!cur) runs.push(cur = { pts: [], v: 0, n: 0 }); cur.pts.push(p); cur.v += v; cur.n++; } else cur = null; }
  let bewegt = false;
  for (const r of runs) {
    if (r.pts.length < 2) continue;
    const bel = r.v / r.n, L = r.pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - r.pts[i][0], p[1] - r.pts[i][1]), 0);
    const tempo = TEMPO[t.art] * (0.45 + 0.55 * bel), unterwegs = Math.min(1, 0.25 + 0.75 * bel), fahrt = Math.max(3, L / tempo), zyklus = fahrt / unterwegs;
    const mod = (x, m) => ((x % m) + m) % m, versatz = mod(r.pts[0][0] * 7 + r.pts[0][1] * 13, zyklus), u = (mod(jetzt / 1000 + versatz, zyklus) / zyklus) / unterwegs;   // Rest immer positiv
    bewegt = true;
    if (u > 1) continue;   // Pause
    let rest = u * L, i = 1; while (i < r.pts.length - 1 && rest > Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1])) { rest -= Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]); i++; }
    const a = r.pts[i - 1], b = r.pts[i], seg = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = [a[0] + (b[0] - a[0]) * rest / seg, a[1] + (b[1] - a[1]) * rest / seg];
    const [x, y] = zuSchirm(q);
    malFahrzeug(t.art, x * dpr, y * dpr, b[0] < a[0], HFARBE[art], jetzt);
  }
  return bewegt;
}
function malFahrzeug(art, x, y, links, farbe, jetzt) {
  const c = ctx, k = dpr * 1.1;
  c.save(); c.translate(x, y); c.scale(links ? -k : k, k); c.lineWidth = 1; c.strokeStyle = '#2E2A24';
  const rr = (x0, y0, w, h, r, f) => { c.beginPath(); c.roundRect(x0, y0, w, h, r); c.fillStyle = f; c.fill(); c.stroke(); };
  const rad = (cx, cy, r) => { c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = '#2E2A24'; c.fill(); };
  if (art === 'gleis') {
    c.translate(0, Math.sin(jetzt / 160) * 0.5);
    rr(-28, -8, 12, 8, 2.5, '#FBF6E8'); rr(-14, -11, 7, 11, 1.5, '#FBF6E8'); rr(-15, -13, 9, 2.6, 1.2, farbe); rr(-7, -7, 14, 7, 3.5, farbe);
    c.fillStyle = '#2E2A24'; c.fillRect(2, -11, 3, 5); c.beginPath(); c.arc(7, -3.5, 2.2, 0, Math.PI * 2); c.fillStyle = '#FFE27A'; c.fill(); c.stroke();
    for (const [cx, r] of [[-24, 1.8], [-19, 1.8], [-10, 2.2], [-3, 2.2], [3.5, 2.2]]) rad(cx, 1, r);
    for (let i = 0; i < 3; i++) { const u = ((jetzt / 1600 + i / 3) % 1); c.globalAlpha = 0.9 * (1 - u); c.beginPath(); c.arc(3.5 - 6 * u, -12 - 12 * u, 2.4 * (0.6 + u), 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill(); c.globalAlpha = 1; }
  } else if (art === 'wasser') {
    c.rotate(Math.sin(jetzt / 600) * 0.12);
    c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(0, 3, 11, 0); c.lineTo(8, 5); c.quadraticCurveTo(0, 7, -8, 5); c.closePath(); c.fillStyle = '#A86B3C'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -15); c.stroke();
    c.beginPath(); c.moveTo(1, -14); c.quadraticCurveTo(9, -8, 1, -1); c.closePath(); c.fillStyle = '#FBF6E8'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, -15); c.lineTo(6, -13.5); c.lineTo(0, -12); c.closePath(); c.fillStyle = farbe; c.fill();
  } else {
    c.translate(0, -Math.abs(Math.sin(jetzt / 140)) * 3);
    c.beginPath(); c.arc(0, -9, 3.2, 0, Math.PI * 2); c.fillStyle = '#F0C8A0'; c.fill(); c.stroke();
    rr(-3, -6, 6, 7, 2, farbe); rr(-5.5, -5.5, 3, 5, 1, '#8A6A3A');
  }
  c.restore();
}

// ---------- Treffer ----------
function treffer(x, y) {
  const [mx, my] = zuKarte(x, y);
  const innen = (pts) => { let r = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > my) !== (yj > my) && mx < ((xj - xi) * (my - yi)) / (yj - yi) + xi) r = !r; } return r; };
  // vorn liegende Häuser zuerst
  for (let n = SZENE.length - 1; n >= 0; n--) {
    const it = SZENE[n];
    if (it.art === 'haus') {
      const sym = SYM.get(hausName(it.h)), g = GROESSE.haus, [ax, ay] = it.a, w = (sym.W / 2) * g * 0.82, h = sym.H * g;
      if (innen([[ax, ay], [ax + w, ay - w / 2], [ax + w, ay - h + w], [ax, ay - h + w / 2], [ax - w, ay - h + w], [ax - w, ay - w / 2]])) return { art: 'konzept', id: it.h.id };
    } else if (it.art === 'wz') {
      const ws = wahrzeichenStand(it.st), name = ws.sichtbar ? it.st.wahrzeichen.name : 'bauplatz', sym = SYM.get(name), g = ws.sichtbar ? GROESSE.wahrzeichen : GROESSE.bauplatz, [ax, ay] = it.a, w = (sym.W / 2) * g, h = (sym.H - oben(name)) * g;
      if (innen([[ax, ay], [ax + w, ay - w / 2], [ax + w, ay - h + w / 2], [ax, ay - h], [ax - w, ay - h + w / 2], [ax - w, ay - w / 2]])) return { art: 'stadt', id: it.st.k };
    }
  }
  for (const st of K.staedte) if (innen(st.flaeche.map((p) => P(...p)))) return { art: 'stadt', id: st.k };
  return null;
}

// ---------- Tafel ----------
const punkteHtml = (pr) => [0, 1, 2, 3, 4].map((i) => `<span class="p${i < Math.round(pr * 5) ? ' an' : ''}"></span>`).join('');
const fensterHtml = (id) => `<span class="fenster" aria-hidden="true">${fensterVon(id).map((f) => `<b class="${f === 'leer' ? '' : f}"></b>`).join('')}</span>`;
const standText = (id) => { const st = staende?.get(id); if (!st) return ''; const name = { mastered: T.mastered, likely: T.likely, gap: T.mapGap, open: T.mapOpen }[st.status]; return st.status === 'open' && !st.tested ? name : `${name} · ${st.tested ? T.tested : T.inferred}`; };
const ortHtml = (kapitel) => { const st = stadtVon.get(kapitel), i = inselVon.get(st.insel), k = K.kontinente.find((x) => x.id === i.kontinent), n = K.kontinente.indexOf(k); return `<p class="ort"><i style="background:${PUNKTFARBE[n % 3]}"></i>${esc(i.titel)} · ${esc(k.titel)}</p>`; };
function zeigeStadt(k, fokus = false) {
  gewaehlt = { art: 'stadt', id: k }; schwebe = null;
  const kap = D.kapitel[k], st = stadtVon.get(k), ids = Object.keys(D.konzepte).filter((id) => D.konzepte[id].c === k), ws = wahrzeichenStand(st);
  const hell = ids.reduce((a, id) => a + hellVon(id), 0), alle = ids.reduce((a, id) => a + fragenVon(id), 0);
  const wz = ws.sichtbar
    ? `${esc(T.inselWahrzeichen)}: <b>${esc(st.wahrzeichen.motiv)}</b>${ws.hell < ws.voll ? `<br><span class="klein">${esc(tx('inselNochNicht', { n: ws.voll, k: ws.hell }))}</span>` : ''}`
    : `${esc(T.inselWahrzeichen)}: <b>${esc(T.inselVerborgen)}</b><br><span class="klein">${esc(tx('inselVerborgenAb', { n: ws.ab }))}</span>`;
  infoInhalt.innerHTML = `<h2 id="info-titel" tabindex="-1">${esc(kap.t)}</h2>${ortHtml(k)}
    <p class="punkte">${punkteHtml(prog.stadt.get(k) ?? 0)}<span class="klein">&nbsp;${esc(tx('inselFenster', { k: hell, n: alle }))}</span></p>
    <p class="wz">${wz}</p>
    <p class="aktionen">${kap.s ? `<a class="knopf" href="${esc(kap.s)}">${esc(T.inselKapitelSkript)}</a>` : ''}${kap.u ? `<a class="knopf zweit" href="${esc(kap.u)}">${esc(T.mapPractice)}</a>` : ''}</p>
    <p class="klein">${esc(tx('inselKonzepte', { n: ids.length }))}</p>
    <ul class="konzepte" role="list">${ids.map((id) => `<li><button type="button" data-id="${esc(id)}">${D.konzepte[id].l}</button> ${fensterHtml(id)}</li>`).join('')}</ul>
    <p class="legende-insel">${esc(T.inselLegende)}</p>`;
  for (const b of infoInhalt.querySelectorAll('ul.konzepte button')) b.addEventListener('click', () => { zeigeKonzept(b.dataset.id, true); hinZu(b.dataset.id); });
  oeffne(fokus);
}
function zeigeKonzept(id, fokus = false) {
  gewaehlt = { art: 'konzept', id }; schwebe = null;
  const k = D.konzepte[id], kap = D.kapitel[k.c], vor = k.r, nach = kinder.get(id), st = standText(id);
  const eintrag = (x, art) => `<li class="${art}"><button type="button" data-id="${esc(x)}">${D.konzepte[x].l}${D.konzepte[x].c !== k.c ? ` <span class="klein">· ${esc(D.kapitel[D.konzepte[x].c].t)}</span>` : ''}</button></li>`;
  const liste = (xs, art) => (xs.length ? xs.map((x) => eintrag(x, art)).join('') : `<li class="klein">${esc(T.mapNone)}</li>`);
  const a = huelleVon(id, (x) => D.konzepte[x].r).size, b = huelleVon(id, (x) => kinder.get(x)).size, hell = hellVon(id), n = fragenVon(id);
  infoInhalt.innerHTML = `<p><button type="button" class="rueck">← ${esc(tx('inselZurueck', { kapitel: kap.t }))}</button></p>
    <h2 id="info-titel" tabindex="-1">${k.l}</h2>${ortHtml(k.c)}
    ${st ? `<p class="stand" data-stand="${staende.get(id).status}">${esc(st)}</p>` : ''}
    <p class="punkte">${fensterHtml(id)}<span class="klein">&nbsp;${esc(tx('inselFenster', { k: hell, n }))}</span></p>
    <div class="sum">${k.s}</div>
    ${k.q ? `<p class="quelle">${esc(T.nachlesen)}: ${esc(k.q)}</p>` : ''}
    <p class="aktionen">${k.u ? `<a class="knopf" href="${esc(k.u)}">${esc(T.inSkript)}</a>` : ''}${kap.u ? `<a class="knopf zweit" href="${esc(kap.u)}">${esc(T.mapPractice)}</a>` : ''}</p>
    <p class="klein">${esc(tx('inselTransitiv', { a, b }))}</p>
    <h3>${esc(T.mapRequires)}</h3><ul class="bez" role="list">${liste(vor, 'vor')}</ul>
    <h3>${esc(T.mapLeadsTo)}</h3><ul class="bez" role="list">${liste(nach, 'nach')}</ul>
    <p class="legende-insel">${esc(T.inselLegende)}</p>`;
  infoInhalt.querySelector('.rueck').addEventListener('click', () => zeigeStadt(k.c, true));
  for (const bt of infoInhalt.querySelectorAll('ul.bez button')) bt.addEventListener('click', () => { zeigeKonzept(bt.dataset.id, true); hinZu(bt.dataset.id); });
  history.replaceState(null, '', `#${id}`);
  oeffne(fokus);
}
function oeffne(fokus) { info.hidden = false; if (fokus) infoInhalt.querySelector('#info-titel')?.focus({ preventScroll: true }); neu(); }
function schliessen() { info.hidden = true; gewaehlt = null; schwebe = null; history.replaceState(null, '', location.pathname + location.search); neu(); }
function hinZu(id) { const h = hausVon.get(id); if (h) { const [x, y] = hausAnker(h); fliege(x, y - 20, Math.max(s, 1)); } }
document.getElementById('info-zu').addEventListener('click', () => { schliessen(); huelle.focus(); });

// ---------- Liste für Tastatur und Screenreader ----------
// Die Liste steht fest im HTML (tools/build.mjs, inselListe): hier nur der Lernstand je Konzept und die Klicks
function baueListe() {
  const standKurz = (id) => { const st = staende?.get(id); return st ? ` <span class="st">(${esc({ mastered: T.mastered, likely: T.likely, gap: T.mapGap, open: T.mapOpen }[st.status])})</span>` : ''; };
  const box = document.getElementById('liste-inhalt');
  for (const b of box.querySelectorAll('button[data-id]')) { const st = standKurz(b.dataset.id); if (st) b.insertAdjacentHTML('afterend', st); }
  box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.id) { zeigeKonzept(b.dataset.id, true); hinZu(b.dataset.id); } else { zeigeStadt(b.dataset.stadt, true); const st = stadtVon.get(b.dataset.stadt), m = P(...st.at); fliege(m[0], m[1], Math.max(s, 0.9)); } });
}
const listeKnopf = document.getElementById('liste-auf'), listeEl = document.getElementById('liste');
listeKnopf.addEventListener('click', () => { const auf = listeEl.hidden; listeEl.hidden = !auf; listeKnopf.setAttribute('aria-expanded', String(auf)); if (auf) listeEl.querySelector('button')?.focus(); });
// Hilfe als modaler Dialog: Escape und ein Klick daneben schließen ihn, danach liegt der Fokus wieder auf dem Knopf
const hilfeKnopf = document.getElementById('hilfe-auf'), hilfeEl = document.getElementById('hilfe');
hilfeKnopf.addEventListener('click', () => { if (!listeEl.hidden) listeKnopf.click(); hilfeEl.showModal(); });
document.getElementById('hilfe-zu').addEventListener('click', () => hilfeEl.close());
hilfeEl.addEventListener('click', (e) => { if (e.target === hilfeEl) hilfeEl.close(); });
hilfeEl.addEventListener('close', () => hilfeKnopf.focus());

// ---------- Teilen ----------
// Nur auf Klick und nur, was im Dialog zu lesen ist; den Stand nennen Text und Bild nur nach dem Haken. Ein Bild des
// Stands gibt es erst, wenn der Chat einen Stand gemerkt hat (log). Siehe web/teilen.js und texte/datenschutz.md.
const teilenEl = document.getElementById('teilen'), teilenKnopf = document.createElement('button');
teilenKnopf.type = 'button'; teilenKnopf.id = 'teilen-auf'; teilenKnopf.textContent = T.inselTeilen; teilenKnopf.setAttribute('aria-haspopup', 'dialog'); teilenKnopf.setAttribute('aria-controls', 'teilen');
hilfeKnopf.before(teilenKnopf);
const tl = (id) => document.getElementById(id);
const teilenHaken = tl('teilen-mit-stand'), teilenText = tl('teilen-text'), teilenBild = tl('teilen-bild'), teilenStatus = tl('teilen-status');
tl('teilen-titel').textContent = T.inselTeilenTitel; tl('teilen-einleitung').textContent = T.inselTeilenEinleitung; tl('teilen-stand-text').textContent = T.inselTeilenStand;
tl('teilen-leer').textContent = T.inselTeilenStandLeer; tl('teilen-text-label').textContent = T.inselTeilenTextLabel; tl('teilen-geraet').textContent = T.inselTeilenAktion;
tl('teilen-kopieren').textContent = T.inselTeilenKopieren; tl('teilen-speichern').textContent = T.inselTeilenBild; tl('teilen-hinweis').textContent = T.inselTeilenHinweis;
teilenBild.setAttribute('role', 'img'); teilenBild.setAttribute('aria-label', T.inselTeilenBildAlt);
if (!navigator.share) tl('teilen-geraet').hidden = true;
const formatWahl = () => document.querySelector('input[name="teilen-format"]:checked')?.value ?? 'feed';
function gesamtStand() { let a = 0, n = 0; for (const st of K.staedte) { a += (prog.stadt.get(st.k) ?? 0) * st.n; n += st.n; } return n ? a / n : 0; }
// Die Welt, wie sie die Kacheln malen (Meer, Inseln, Städte, Gleise, Brücken: kein Haus, kein Wahrzeichen, kein Dekor), in ein
// Feld. Ausschnitt: die Inseln, auf denen schon etwas hell ist, mit Rand; ohne Stand die ganze Welt.
function ausschnitt() {
  const hu = K.huelle, box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const i of K.inseln) {
    if (!i.kapitel.some((k) => (prog.stadt.get(k) ?? 0) > 0)) continue;
    for (const [x, y] of blob(i.at[0], i.at[1], i.ra * 1.2, i.rb * 1.2, i.seed).map(([a, b]) => P(a, b))) { box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y); }
  }
  return box.x0 === Infinity ? hu : box;
}
// Ein Bild der echten Karte (mit Häusern, Dekor, Schiffen, Schildern), in Pixeln b × h: Der Zeichenweg der Seite läuft einmal
// auf dem sichtbaren Canvas mit anderer Kamera und Größe und wird zurückgesetzt, bevor der Browser etwas malt. Ohne Auswahl und
// Hervorhebung, und ohne das, was nur Entdecker finden (SZENE ohne 'wunder' und 'schatz').
function kartenFoto(b, h) {
  const alt = { s, ox, oy, breite, hoehe, gewaehlt, schwebe, flug, SZENE, w: bild.width, h: bild.height }, a = ausschnitt();
  try {
    breite = b / dpr; hoehe = h / dpr; bild.width = b; bild.height = h; gewaehlt = null; schwebe = null; flug = null;
    SZENE = SZENE.filter((it) => it.art !== 'wunder' && it.art !== 'schatz');
    const mw = Math.max(a.x1 - a.x0, 1100) * 1.06, mh = Math.max(a.y1 - a.y0, 900) * 1.06;
    s = Math.min(breite / mw, hoehe / mh); ox = breite / 2 - ((a.x0 + a.x1) / 2) * s; oy = hoehe / 2 - ((a.y0 + a.y1) / 2) * s;
    male(performance.now());
    const aus = document.createElement('canvas'); aus.width = b; aus.height = h; aus.getContext('2d').drawImage(bild, 0, 0); return aus;
  } finally {
    ({ s, ox, oy, breite, hoehe, gewaehlt, schwebe, flug, SZENE } = alt); bild.width = alt.w; bild.height = alt.h; neu();
  }
}
function teilenAktualisieren() {
  const mit = teilenHaken.checked && log.length > 0, p = prozent(gesamtStand());
  teilenText.value = mit ? tx('inselTeilenMitStand', { course: D.kursTitel, p, url: teilenLink(location) })
    : tx('inselTeilenAllgemein', { course: D.kursTitel, n: Object.keys(D.konzepte).length, url: teilenLink(location) });
  teilenBild.hidden = !mit; tl('teilen-art').hidden = !mit; tl('teilen-format').hidden = !mit; tl('teilen-speichern').hidden = !mit; teilenStatus.textContent = '';
  if (!mit) return;
  const format = formatWahl(), art = document.querySelector('input[name="teilen-art"]:checked')?.value ?? 'karte', schrift = getComputedStyle(document.body).fontFamily;
  const texte = { titel: T.inselTeilenBildTitel, kurs: D.kursTitel, prozentLabel: T.inselTeilenBildProzent, frage: T.inselTeilenBildFrage, link: teilenLink(location).replace(/^https?:\/\//, '').replace(/\/$/, '') };
  if (art === 'balken') zeichnePlakat(teilenBild, { format, zeilen: K.inseln.map((i) => ({ titel: i.titel, anteil: prog.insel.get(i.id) ?? 0, farbe: PUNKTFARBE[K.kontinente.findIndex((k) => k.id === i.kontinent) % 3] })), gesamt: gesamtStand(), schrift, texte });
  else zeichnePlakat(teilenBild, { format, foto: kartenFoto(FORMATE[format].feld.b * dpr, FORMATE[format].feld.h * dpr), gesamt: gesamtStand(), schrift, texte });
}
teilenKnopf.addEventListener('click', () => {
  if (!K) return;
  if (!listeEl.hidden) listeKnopf.click();
  teilenHaken.checked = false; teilenHaken.disabled = !log.length; tl('teilen-leer').hidden = log.length > 0;
  teilenAktualisieren(); teilenEl.showModal();
});
teilenHaken.addEventListener('change', teilenAktualisieren);
for (const r of document.querySelectorAll('input[name="teilen-art"], input[name="teilen-format"]')) r.addEventListener('change', teilenAktualisieren);
tl('teilen-format-kopf').textContent = T.inselTeilenFormat; tl('teilen-format-feed').textContent = T.inselTeilenFormatFeed; tl('teilen-format-story').textContent = T.inselTeilenFormatStory;
tl('teilen-art-kopf').textContent = T.inselTeilenArt; tl('teilen-art-karte').textContent = T.inselTeilenArtKarte; tl('teilen-art-balken').textContent = T.inselTeilenArtBalken;
tl('teilen-zu').addEventListener('click', () => teilenEl.close());
teilenEl.addEventListener('click', (e) => { if (e.target === teilenEl) teilenEl.close(); });
teilenEl.addEventListener('close', () => teilenKnopf.focus());
const teilenDatei = () => (teilenHaken.checked && log.length ? alsDatei(teilenBild, dateiName(D.kurs, formatWahl())) : null);
tl('teilen-geraet').addEventListener('click', async () => {
  const datei = await teilenDatei(), r = await teileMitGeraet({ titel: T.inselTeilenBildTitel, text: teilenText.value, url: teilenLink(location), datei });
  teilenStatus.textContent = r === 'ok' ? T.inselTeilenGeteilt : r === false ? T.inselTeilenFehler : '';
});
tl('teilen-kopieren').addEventListener('click', async () => { teilenStatus.textContent = (await kopiere(teilenText.value)) ? T.inselTeilenKopiert : T.inselTeilenFehler; });
tl('teilen-speichern').addEventListener('click', async () => { const d = await teilenDatei(); if (d) { speichere(d); teilenStatus.textContent = T.inselTeilenBildGespeichert; } });
// Ansicht in drei Stufen: Simpel ist ein Link zur alten Karte (mit dem gewählten Konzept im Anker), Schön und Schnucklig
// schalten hier um
const ansichtKnoepfe = [...document.querySelectorAll('#ansicht button[data-ansicht]')], simpelLink = document.getElementById('ansicht-simpel');
function ansicht(name) {
  schoen = name === 'schoen';
  for (const x of ansichtKnoepfe) x.setAttribute('aria-pressed', String(x.dataset.ansicht === name));
  if (K) { SZENE = szene(); neu(); }
}
for (const b of ansichtKnoepfe) b.addEventListener('click', () => ansicht(b.dataset.ansicht));
if (new URLSearchParams(location.search).get('ansicht') === 'schoen') ansicht('schoen');
simpelLink.addEventListener('click', () => { simpelLink.href = `simpel/${gewaehlt?.art === 'konzept' ? `#${encodeURIComponent(gewaehlt.id)}` : ''}`; });

// ---------- Eingabe ----------
const zeiger = new Map(); let start = null, pinch = null, letztesAntippen = null, letzterTyp = 'mouse';
// Zwei Finger: der Kartenpunkt unter der Mitte zwischen den Fingern bleibt unter dieser Mitte, auch wenn sie wandert
function pinchStart() {
  const r = huelle.getBoundingClientRect(), [a, b] = [...zeiger.values()];
  pinch = { d: Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])), s, m: zuKarte((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top) };
}
huelle.addEventListener('pointerdown', (e) => {
  flug = null; letzterTyp = e.pointerType;
  try { huelle.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ } zeiger.set(e.pointerId, [e.clientX, e.clientY]);
  if (zeiger.size === 1) { start = { x: e.clientX, y: e.clientY, ox, oy, bewegt: false, typ: e.pointerType }; huelle.classList.add('zieht'); }
  if (zeiger.size === 2) { pinchStart(); if (start) start.bewegt = true; }
});
huelle.addEventListener('pointermove', (e) => {
  const r = huelle.getBoundingClientRect();
  if (!zeiger.has(e.pointerId)) { if (e.pointerType === 'mouse' && K) { const t = treffer(e.clientX - r.left, e.clientY - r.top), alt = schwebe; schwebe = t && !(gewaehlt && t.art === gewaehlt.art && t.id === gewaehlt.id) ? t : null; huelle.style.cursor = t ? 'pointer' : ''; if (JSON.stringify(alt) !== JSON.stringify(schwebe)) neu(); } return; }
  zeiger.set(e.pointerId, [e.clientX, e.clientY]);
  if (zeiger.size >= 2) {
    if (!pinch || !K) return;
    const [a, b] = [...zeiger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2 - r.left, my = (a[1] + b[1]) / 2 - r.top;
    s = clamp(pinch.s * d / pinch.d, minS(), maxS()); ox = mx - pinch.m[0] * s; oy = my - pinch.m[1] * s; begrenzen(); neu(); return;
  }
  // Finger verrutschen beim Antippen: für Touch mehr Spielraum, bevor es als Ziehen gilt
  if (start) { const dx = e.clientX - start.x, dy = e.clientY - start.y; if (Math.hypot(dx, dy) > (start.typ === 'mouse' ? 5 : 12)) start.bewegt = true; if (start.bewegt) { ox = start.ox + dx; oy = start.oy + dy; begrenzen(); neu(); } }
});
const los = (e) => {
  zeiger.delete(e.pointerId);
  // Von zwei Fingern auf einen: der verbliebene zieht ab hier weiter, statt von der Lage vor dem Zoomen aus (das war der
  // Sprung nach dem Zoomen mit zwei Fingern); bei drei Fingern rechnet das Zoomen mit den zwei übrigen neu
  if (zeiger.size >= 2) { pinchStart(); return; }
  if (pinch) { pinch = null; if (zeiger.size === 1) { const [p] = zeiger.values(); start = { x: p[0], y: p[1], ox, oy, bewegt: true, typ: e.pointerType }; } }
  if (zeiger.size) return;
  huelle.classList.remove('zieht');
  if (start && !start.bewegt && e.type === 'pointerup' && K) {
    const r = huelle.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, jetzt = performance.now();
    let t = treffer(x, y);
    const touch = start.typ !== 'mouse';
    // Touch in zwei Schritten: erstes Antippen zeigt die Wege, zweites öffnet die Tafel. Ein zweites Antippen kurz danach
    // und nahe dabei bestätigt das erste Ziel, auch wenn der Finger ein paar Pixel daneben liegt.
    const bestaetigt = touch && schwebe && letztesAntippen && jetzt - letztesAntippen.t < 1500 && Math.hypot(x - letztesAntippen.x, y - letztesAntippen.y) < 30;
    if (bestaetigt) t = schwebe;
    letztesAntippen = touch ? { x, y, t: jetzt } : null;
    if (t && touch && !bestaetigt && !(schwebe && schwebe.art === t.art && schwebe.id === t.id) && !(gewaehlt && gewaehlt.art === t.art && gewaehlt.id === t.id)) { schwebe = t; neu(); }
    else if (t?.art === 'konzept') zeigeKonzept(t.id);
    else if (t?.art === 'stadt') zeigeStadt(t.id);
    else {
      // Antippen auf freies Inselland, solange man die Häuser kaum sieht: zur Insel hinzoomen
      const [mx, my] = zuKarte(x, y), insel = s < 0.5 && K.inseln.find((i) => { const [wx, wy] = [my + mx / 2, my - mx / 2]; return ((wx - i.at[0]) / i.ra) ** 2 + ((wy - i.at[1]) / i.rb) ** 2 <= 1; });
      if (insel) { const m = P(...insel.at); fliege(m[0], m[1], Math.min(breite / (2.4 * insel.ra), hoehe / (1.4 * insel.rb), 1.2)); }
      else schliessen();
    }
  }
  start = null;
};
huelle.addEventListener('pointerup', los); huelle.addEventListener('pointercancel', los);
// Nur die Maus verlässt die Karte im Wortsinn; ein Finger löst nach jedem Antippen pointerleave aus, und das
// würde das erste Antippen (Wege zeigen) sofort wieder vergessen, sodass das zweite nie die Tafel öffnet.
huelle.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && schwebe && !zeiger.size) { schwebe = null; neu(); } });
huelle.addEventListener('wheel', (e) => { e.preventDefault(); const r = huelle.getBoundingClientRect(); zoomUm(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
// Doppelklick zoomt nur mit der Maus: der Browser meldet auch zweimaliges Antippen als dblclick, und das zweite
// Antippen öffnet schon die Tafel; mit Zoom dazu sprang die Karte
huelle.addEventListener('dblclick', (e) => { if (letzterTyp !== 'mouse') return; const r = huelle.getBoundingClientRect(); zoomUm(1.8, e.clientX - r.left, e.clientY - r.top); });
document.addEventListener('keydown', (e) => {
  if (hilfeEl.open || teilenEl.open) return;   // der Dialog schließt sich mit Escape selbst; Tasten gehören solange ihm
  if (e.key === 'Escape') { if (!info.hidden) { schliessen(); huelle.focus(); } else if (!listeEl.hidden) { listeKnopf.click(); listeKnopf.focus(); } return; }
  if (e.target.closest?.('input, textarea, .info, .insel-liste') || e.altKey || e.ctrlKey || e.metaKey || !K) return;
  const schritt = 80, m = [breite / 2, hoehe / 2];
  if (e.key === '+' || e.key === '=') zoomUm(1.3, ...m); else if (e.key === '-') zoomUm(1 / 1.3, ...m); else if (e.key === '0') ganz();
  else if (e.key === 'ArrowLeft') { ox += schritt; begrenzen(); neu(); } else if (e.key === 'ArrowRight') { ox -= schritt; begrenzen(); neu(); }
  else if (e.key === 'ArrowUp') { oy += schritt; begrenzen(); neu(); } else if (e.key === 'ArrowDown') { oy -= schritt; begrenzen(); neu(); }
  else return;
  e.preventDefault();
});
document.getElementById('zoom-rein').addEventListener('click', () => zoomUm(1.4, breite / 2, hoehe / 2));
document.getElementById('zoom-raus').addEventListener('click', () => zoomUm(1 / 1.4, breite / 2, hoehe / 2));
document.getElementById('zoom-alles').addEventListener('click', () => ganz());
new ResizeObserver(() => { const war = K && Math.abs(s - fitS) < 1e-6; groesse(); kacheln.clear(); if (K) { if (war) ganz(); else { begrenzen(); neu(); } } }).observe(huelle);
const hinweis = document.getElementById('hinweis'); setTimeout(() => hinweis.classList.add('weg'), 9000);

// ---------- Start ----------
async function los0() {
  try {
    const [karte, sprite, manifest] = await Promise.all([
      fetch(`../karte.${D.lang}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
      fetch('../../assets/karte-symbole.svg').then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }),
      fetch('../../assets/karte-symbole.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
    ]);
    K = karte; MAN = manifest; leseSprite(sprite);
  } catch { statusEl.textContent = T.inselFehler; return; }
  for (const st of K.staedte) stadtVon.set(st.k, st);
  for (const h of K.haeuser) hausVon.set(h.id, h);
  for (const i of K.inseln) { inselVon.set(i.id, i); kontinentVon.set(i.id, i.kontinent); }
  // Stand je Stadt = Mittel der Fensteranteile ihrer Häuser; Insel und Kontinent gewichtet nach Häusern
  for (const st of K.staedte) { const ids = Object.keys(D.konzepte).filter((id) => D.konzepte[id].c === st.k); prog.stadt.set(st.k, ids.length ? ids.reduce((a, id) => a + (fragenVon(id) ? hellVon(id) / fragenVon(id) : 0), 0) / ids.length : 0); st.n = ids.length; }
  for (const i of K.inseln) { const sts = i.kapitel.map((k) => stadtVon.get(k)), n = sts.reduce((a, st) => a + st.n, 0); prog.insel.set(i.id, n ? sts.reduce((a, st) => a + prog.stadt.get(st.k) * st.n, 0) / n : 0); }
  for (const k of K.kontinente) { const is = K.inseln.filter((i) => i.kontinent === k.id), n = is.reduce((a, i) => a + i.kapitel.reduce((b, ch) => b + stadtVon.get(ch).n, 0), 0); prog.kontinent.set(k.id, n ? is.reduce((a, i) => a + prog.insel.get(i.id) * i.kapitel.reduce((b, ch) => b + stadtVon.get(ch).n, 0), 0) / n : 0); }
  netzVorbereiten(); baueListe(); SZENE = szene();
  if (!log.length) hinweis.textContent += ' ' + T.inselSkizze;
  statusEl.textContent = '';
  groesse(); ganz();
  let anker = ''; try { anker = decodeURIComponent(location.hash.slice(1)); } catch { /* kaputter Anker */ }
  if (D.konzepte[anker] && hausVon.has(anker)) { zeigeKonzept(anker); hinZu(anker); }
  // Anker später geändert (zweiter Link auf ein Konzept): dorthin
  addEventListener('hashchange', () => { let a = ''; try { a = decodeURIComponent(location.hash.slice(1)); } catch { /* kaputt */ } if (D.konzepte[a] && hausVon.has(a) && gewaehlt?.id !== a) { zeigeKonzept(a); hinZu(a); } });
}
los0();
