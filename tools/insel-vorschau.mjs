// Szene der Inselwelt als SVG, für das Vorschaubild der Karte der Inhalte (tools/vorschaubild.mjs macht daraus das PNG).
// Zeichnet wie web/insel.js, nur ganz ausgemalt: jeder Lernstand 1, jedes Fenster hell, jedes Wahrzeichen in Farbe,
// alles Dekor, Schiffe und Boote. Die Wunder und die Schatzinsel bleiben weg: sie sind ein Geheimnis für Fleißige
// (DEVELOPMENT_PLAN §3.4) und gehören nicht auf ein Bild, das jeder sieht.
//
// Gleiche Lage wie die Seite: Geometrie aus tools/karte-daten.mjs (wie der Bau), Symbole aus tools/karte-symbole.mjs
// (wie das Sprite), Inselform aus web/karte-geo.js. Die Farben sind die Endfarben der Mischungen in insel.js
// (mix(skizze, farbe, 1)); ändert sich dort eine, hier mitziehen (test/og.test.mjs merkt es nicht).
import { P, blob } from '../web/karte-geo.js';
import { karteDaten } from './karte-daten.mjs';
import { alleSymbole, sprite } from './karte-symbole.mjs';

const r1 = (v) => Math.round(v * 10) / 10;
const pkt = (pts) => pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ');
const pfad = (pts, zu = false) => `M${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' L')}${zu ? ' Z' : ''}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const GROESSE = { wahrzeichen: 0.5, haus: 100 / 128 / 1.8, dekor: 0.6 };
const FAMILIE = ['cor', 'tea', 'pur'];
const FENSTER = ['#FFE27A', '#96702A'];

// Welt der Karte (Kartenpunkte, Symbole in Tiefenreihenfolge) für einen Ausschnitt. ziel: Inseln, die das Bild füllen
// sollen, in den Bereich [x0, y0, x1, y1] des Bildes (breite × hoehe Pixel; Meer füllt das ganze Bild). Gibt { svg, defs,
// s, ox, oy, schilder } zurück: svg ist eine Gruppe in Bildpixeln.
export function inselSzene({ loaded, res, lang, ziel, breite, hoehe, bereich = [0, 0, breite, hoehe] }) {
  const K = karteDaten(loaded, res, lang);
  const fragen = new Map(); for (const q of res.questions) fragen.set(q.concept, (fragen.get(q.concept) ?? 0) + 1);
  const stadtVon = new Map(K.staedte.map((st) => [st.k, st])), inselVon = new Map(K.inseln.map((i) => [i.id, i]));
  const W = (pts, z = 0) => pts.map(([x, y]) => P(x, y, z));

  // Kamera: Umrisse der Zielinseln samt Lagune passen ins Bild
  const umriss = ziel.flatMap((id) => { const i = inselVon.get(id); return W(blob(i.at[0], i.at[1], i.saum[0], i.saum[1], i.id.length * 3)); });
  const xs = umriss.map((p) => p[0]), ys = umriss.map((p) => p[1]);
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys);
  const [ax0, ay0, ax1, ay1] = bereich, s = Math.min((ax1 - ax0) / (bx1 - bx0), (ay1 - ay0) / (by1 - by0));
  const ox = (ax0 + ax1) / 2 - ((bx0 + bx1) / 2) * s, oy = (ay0 + ay1) / 2 - ((by0 + by1) / 2) * s;
  const sichtbar = { x0: -ox / s - 200, y0: -oy / s - 300, x1: (breite - ox) / s + 200, y1: (hoehe - oy) / s + 200 };
  const drin = ([x, y]) => x > sichtbar.x0 && x < sichtbar.x1 && y > sichtbar.y0 && y < sichtbar.y1;

  const g = [];
  const linie = (pts, farbe, w, dash) => g.push(`<path d="${pfad(pts)}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash.join(' ')}"` : ''}/>`);
  const flaeche = (pts, fill, stroke, w) => g.push(`<path d="${pfad(pts, true)}" fill="${fill ?? 'none'}"${stroke ? ` stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"` : ''}/>`);

  // Meer mit Wellen: je Feld von 150 Kartenpunkten ein Bogen, Lage wie in insel.js
  g.push(`<rect x="${r1(sichtbar.x0)}" y="${r1(sichtbar.y0)}" width="${r1(sichtbar.x1 - sichtbar.x0)}" height="${r1(sichtbar.y1 - sichtbar.y0)}" fill="#BFDDEA"/>`);
  const F = 150; let wellen = '';
  for (let fx = Math.floor(sichtbar.x0 / F) - 1; fx <= sichtbar.x1 / F; fx++) for (let fy = Math.floor(sichtbar.y0 / F) - 1; fy <= sichtbar.y1 / F; fy++) {
    const h = Math.sin(fx * 12.9898 + fy * 78.233) * 43758.5453, rx = h - Math.floor(h), h2 = Math.sin(fx * 39.3468 + fy * 11.135) * 24634.6345, ry = h2 - Math.floor(h2);
    const x = r1((fx + rx) * F), y = r1((fy + ry) * F);
    wellen += `M${x},${y} Q${r1(x + 6)},${r1(y - 6)} ${r1(x + 12)},${y} Q${r1(x + 18)},${r1(y + 6)} ${r1(x + 24)},${y} `;
  }
  g.push(`<path d="${wellen.trim()}" fill="none" stroke="#A9C3CC" stroke-width="${r1(1.6 / s)}" stroke-linecap="round"/>`);

  // Lagune, Inseln, Städte, Wege (Endfarben aus malGelaende)
  for (const k of K.kontinente) {
    const saeume = k.inseln.map((id) => { const i = inselVon.get(id); return W(blob(i.at[0], i.at[1], i.saum[0], i.saum[1], i.id.length * 3)); });
    for (const h of saeume) flaeche(h, null, '#9AD9EA', 6);
    for (const h of saeume) flaeche(h, '#82CCE0');
  }
  for (const i of K.inseln) {
    const sd = i.seed;
    flaeche(W(blob(i.at[0], i.at[1], i.ra * 1.1, i.rb * 1.1, sd), -1), null, '#FBF8EE', 5);
    flaeche(W(blob(i.at[0], i.at[1], i.ra * 1.05, i.rb * 1.05, sd), -2), '#EBDAA2', '#C9B073', 1.5);
    flaeche(W(blob(i.at[0], i.at[1], i.ra, i.rb, sd), -7), '#4D8E34');
    flaeche(W(blob(i.at[0], i.at[1], i.ra, i.rb, sd)), '#86C455', '#5E9C3A', 2);
  }
  for (const st of K.staedte) flaeche(W(st.flaeche, 0.4), '#A9D468', '#9CC860', 1);
  for (const w of K.stadtwege) linie(W(w.pts, 0.6), '#DDC488', 3.2);
  for (const v of K.verbindungen) {
    if (v.art === 'faehre') linie(W(v.pts), '#4F86A8', 3, [10, 8]);
    if (v.art === 'schiff') linie(W(v.pts), '#8A99A1', 3.5, [12, 9]);
  }
  // Gleise: Schwellen über alle Strecken entdoppelt, darüber zwei Schienen
  const schw = new Map();
  for (const e of K.netz.kanten) {
    if (e.art !== 'gleis') continue;
    const pts = e.pts, nrm = pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
    let d = '', acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let t = (6 - acc % 6) % 6; t < L; t += 6) {
        const x = a[0] + (b[0] - a[0]) * t / L, y = a[1] + (b[1] - a[1]) * t / L, gx = Math.round(x / 4), gy = Math.round(y / 4);
        let da = false; for (let dx = -1; dx <= 1 && !da; dx++) for (let dy = -1; dy <= 1 && !da; dy++) { const o = schw.get(`${gx + dx},${gy + dy}`); if (o && Math.hypot(o[0] - x, o[1] - y) < 4.5) da = true; }
        if (da) continue; schw.set(`${gx},${gy}`, [x, y]);
        const [n0, n1] = nrm[i], p0 = P(x + n0 * 4.5, y + n1 * 4.5), p1 = P(x - n0 * 4.5, y - n1 * 4.5);
        d += `M${r1(p0[0])},${r1(p0[1])} L${r1(p1[0])},${r1(p1[1])} `;
      }
      acc += L;
    }
    if (d) g.push(`<path d="${d.trim()}" fill="none" stroke="#8B7D68" stroke-width="1.6" stroke-linecap="round"/>`);
    linie(pts.map((q, i) => P(q[0] + nrm[i][0] * 2.2, q[1] + nrm[i][1] * 2.2)), '#5A5348', 1.1);
    linie(pts.map((q, i) => P(q[0] - nrm[i][0] * 2.2, q[1] - nrm[i][1] * 2.2)), '#4A4A48', 1.1);
  }
  // Brücken: Pfeiler, Deck mit Planken, Geländer
  for (const v of K.verbindungen) {
    if (v.art !== 'bruecke') continue;
    const [a, b] = v.pts, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * 7, ny = ux * 7;
    for (const t of [0.15, 0.38, 0.62, 0.85]) { const p = [a[0] + dx * t, a[1] + dy * t]; linie([P(p[0] + nx, p[1] + ny, 6), P(p[0] + nx, p[1] + ny, 0)], '#6B4F2A', 3.2); }
    linie([P(a[0] - nx, a[1] - ny, 12), P(b[0] - nx, b[1] - ny, 12)], '#8B6A3A', 1.4);
    flaeche([P(a[0] - nx, a[1] - ny, 6), P(b[0] - nx, b[1] - ny, 6), P(b[0] + nx, b[1] + ny, 6), P(a[0] + nx, a[1] + ny, 6)], '#C9A66B', '#7A5B2E', 0.8);
    let d = ''; for (let t = 5; t < L; t += 6) { const p = [a[0] + ux * t, a[1] + uy * t], q0 = P(p[0] - nx, p[1] - ny, 6), q1 = P(p[0] + nx, p[1] + ny, 6); d += `M${r1(q0[0])},${r1(q0[1])} L${r1(q1[0])},${r1(q1[1])} `; }
    if (d) g.push(`<path d="${d.trim()}" fill="none" stroke="#A5844E" stroke-width="0.8"/>`);
    linie([P(a[0] + nx, a[1] + ny, 12), P(b[0] + nx, b[1] + ny, 12)], '#8B6A3A', 1.4);
  }
  for (const st of K.staedte) {
    const n = st.bahnhof && K.netz.knoten[st.bahnhof]; if (!n) continue;
    flaeche([P(n[0] - 6, n[1] - 6, 1.5), P(n[0] + 6, n[1] - 6, 1.5), P(n[0] + 6, n[1] + 6, 1.5), P(n[0] - 6, n[1] + 6, 1.5)], '#C9BCA0', '#6E6656', 0.8);
  }

  // Symbole in Tiefenreihenfolge (wie szene() in insel.js, ohne Wunder und Schatzinsel)
  const liste = alleSymbole(), sym = new Map(liste.map((x) => [x.name, x])), benutzt = new Set();
  const items = [];
  const kontinentIndex = (h) => K.kontinente.findIndex((k) => k.id === inselVon.get(stadtVon.get(h.k).insel).kontinent);
  for (const h of K.haeuser) {
    const n = fragen.get(h.id) ?? 0, fl = n <= 4 ? 1 : n <= 8 ? 2 : 3;
    items.push({ key: h.at[0] + h.at[1], name: `haus-${FAMILIE[kontinentIndex(h) % 3]}-${fl}-${h.dach}`, a: P(h.at[0] + 11, h.at[1] + 11), g: GROESSE.haus, fenster: n });
  }
  for (const st of K.staedte) items.push({ key: st.wahrzeichen.at[0] + st.wahrzeichen.at[1] - 1, name: st.wahrzeichen.name, a: P(st.wahrzeichen.at[0], st.wahrzeichen.at[1]), g: GROESSE.wahrzeichen });
  for (const d of K.dekor) {
    const m = P(...d.at);
    if (d.wasser) { if (d.t < 1) items.push({ key: -1e5 + m[0] / 10, name: d.art, a: m, g: GROESSE.dekor * d.s }); continue; }
    if (d.t < 1.1) items.push({ key: d.at[0] + d.at[1], name: d.art, a: m, g: GROESSE.dekor * d.s });
  }
  for (const v of K.verbindungen) {
    if (v.art === 'schiff') {
      let L = 0; for (let i = 1; i < v.pts.length; i++) L += Math.hypot(...[0, 1].map((j) => P(...v.pts[i])[j] - P(...v.pts[i - 1])[j]));
      for (const t of L < 300 ? [0.5] : [0.28, 0.72]) {
        const i = Math.round(t * (v.pts.length - 1)), a = P(...v.pts[i]), b = P(...v.pts[Math.min(v.pts.length - 1, i + 1)]);
        items.push({ key: -1e5 + a[0] / 10, name: 'schiff', a, g: 0.6, spiegeln: (b[0] < a[0]) !== (t > 0.5) });
      }
    }
    if (v.art === 'faehre') items.push({ key: -1e5, name: 'ruderboot', a: P((v.pts[0][0] + v.pts[1][0]) / 2, (v.pts[0][1] + v.pts[1][1]) / 2), g: 0.5 });
  }
  items.sort((a, b) => a.key - b.key);
  for (const it of items) {
    const sy = sym.get(it.name); if (!sy || !drin(it.a)) continue;
    benutzt.add(it.name);
    const x = it.a[0] - (sy.W / 2) * it.g, y = it.a[1] - sy.H * it.g, w = sy.W * it.g, h = sy.H * it.g;
    g.push(it.spiegeln
      ? `<g transform="translate(${r1(x + w)} ${r1(y)}) scale(-1 1)"><use xlink:href="#k-${it.name}" width="${r1(w)}" height="${r1(h)}"/></g>`
      : `<use xlink:href="#k-${it.name}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"/>`);
    for (const poly of (sy.fenster?.slots ?? []).slice(0, it.fenster ?? 0)) {
      g.push(`<polygon points="${pkt(poly.map(([u, v]) => [x + u * it.g, y + v * it.g]))}" fill="${FENSTER[0]}" stroke="${FENSTER[1]}" stroke-width="${r1(Math.max(0.5 / s, it.g))}"/>`);
    }
  }
  const defs = sprite(liste.filter((x) => benutzt.has(x.name))).replace(/^<svg[^>]*>\n?/, '').replace(/<\/svg>\s*$/, '').replace(/<symbol id="k-[^"]+-skizze"[\s\S]*?<\/symbol>\n?/g, '');
  const svg = `<g transform="translate(${r1(ox)} ${r1(oy)}) scale(${Math.round(s * 1e4) / 1e4})">${g.join('')}</g>`;
  // Inselnamen als Schilder wie auf der Seite (Schrift am Schirm, mit hellem Rand)
  const schilder = ziel.map((id) => { const i = inselVon.get(id); return { text: i.titel, x: i.schild.x * s + ox, y: i.schild.y * s + oy }; });
  return { svg, defs, s, ox, oy, schilder };
}
