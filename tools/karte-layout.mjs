// Layout der Wissenskarte (DEVELOPMENT_PLAN §3.4). Reine Geometrie im isometrischen Weltmaß:
// Bildschirm = P(x, y) = (x − y, (x + y) / 2). Kein Lernstand, keine Fragenzahl: dieselbe Struktur gibt dieselbe Karte.
// Zufälle kommen aus Ids (hash) und aus je Insel bzw. Kontinent gesäten Folgen, damit eine Änderung an einer Stelle
// nicht das Dekor überall verschiebt.
//
// Verschachtelt von innen nach außen:
//   Stadt (Kapitel)   Konzepte geschichtet nach Voraussetzungen, Häuser leicht versetzt, Wahrzeichenplatz rechts
//   Insel             Städte in Buchreihenfolge als Leseband, versetzt, Zeilen verspringen
//   Kontinent         Inseln nach dem Median ihrer Kapitel dicht gepackt, im Zickzack, rechts bis unterhalb
//   Welt              Kontinente in festen Richtungen (karte.kontinente[].richtung) nach ihren Inseln samt Saum gepackt
//   Netz              Brücken, Fähren, Schiffsrouten mit Anlegern, dann Gleise je Insel (gebündelt, geglättet)
//   Plätze, Dekor, Schilder
//
// Aufruf: karteLayout({ concepts, chapters, karte, titel }) mit
//   concepts  [{ id, chapter, requires }]
//   chapters  Kapitel in Buchreihenfolge
//   karte     course.karte (kontinente, wahrzeichen)
//   titel     { kapitel(k), insel(id), kontinent(id) } in der Sprache der Seite (für Schilderbreiten)

export const KARTE_VERSION = 1;

// ---------- kleine Helfer ----------
export const P = (x, y, z = 0) => [x - y, (x + y) / 2 - z];
const r1 = (v) => Math.round(v * 10) / 10;
const rp = (p) => [r1(p[0]), r1(p[1])];
export const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
// gesäte Folge (mulberry32), Saat aus einer Id
const folge = (id) => { let a = Math.floor(hash(id) * 4294967296) | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const uniq = (arr) => { const s = new Set(), o = []; for (const [a, b] of arr) { const k = a + '\u0000' + b; if (!s.has(k)) { s.add(k); o.push([a, b]); } } return o; };
const inEll = (p, c, ra, rb) => ((p[0] - c[0]) / ra) ** 2 + ((p[1] - c[1]) / rb) ** 2 <= 1;
const segDist = (x, y, [a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };

// Maße (Weltmaß)
export const MASS = {
  haus: 22, hausAbstand: 10, stadtRand: 28,
  wzSeite: 48, wzZusatz: 28,          // Wahrzeichen: Seitenlänge der Grundfläche, Zusatzbreite der Stadt
  stadtAbstand: 34, inselRand: 48, inselFaktor: 1.35,
  saum: (I) => [I.ra * 1.12 + 55, I.rb * 1.12 + 55],
  gitter: 8, wunderR: 95, schatzR: 170,
};

// ---------- Graphen ----------
function dagLayers(nodes, edges) {
  const out = new Map(nodes.map((n) => [n, []])), inn = new Map(nodes.map((n) => [n, []]));
  for (const [a, b] of uniq(edges)) if (a !== b && out.has(a) && out.has(b)) out.get(a).push(b);
  const state = new Map(), kept = [];
  const dfs = (n) => { state.set(n, 1); for (const m of out.get(n)) { const s = state.get(m); if (s === 1) continue; kept.push([n, m]); if (!s) dfs(m); } state.set(n, 2); };
  nodes.forEach((n) => { if (!state.get(n)) dfs(n); });
  kept.forEach(([a, b]) => inn.get(b).push(a));
  const lay = new Map();
  const L = (n) => { if (lay.has(n)) return lay.get(n); lay.set(n, 0); let v = 0; for (const p of inn.get(n)) v = Math.max(v, L(p) + 1); lay.set(n, v); return v; };
  nodes.forEach(L);
  return { lay, inn };
}
// transitive Reduktion: nur Kanten, die nicht auch über einen Umweg gehen
export function reduce(nodes, edges) {
  const { inn } = dagLayers(nodes, edges); const kept = []; const out = new Map(nodes.map((n) => [n, []]));
  for (const n of nodes) for (const q of inn.get(n)) { kept.push([q, n]); out.get(q).push(n); }
  const reach = (a, b) => { const st = [a], seen = new Set([a]); while (st.length) { const x = st.pop(); for (const y of out.get(x)) { if (x === a && y === b) continue; if (y === b) return true; if (!seen.has(y)) { seen.add(y); st.push(y); } } } return false; };
  return kept.filter(([a, b]) => !reach(a, b));
}

// Konzepte einer Stadt: geschichtet in Voraussetzungsrichtung (Schichten entlang x), lange Ketten gefaltet
function place(nodes, edges, sz, gu, gv) {
  const { lay, inn } = dagLayers(nodes, edges);
  const nl = Math.max(...nodes.map((n) => lay.get(n))) + 1;
  const Ls = Array.from({ length: nl }, () => []); nodes.forEach((n) => Ls[lay.get(n)].push(n));
  const pos = new Map();
  Ls.forEach((layer, l) => {
    if (l > 0) { const bc = (n) => { const p = inn.get(n).filter((x) => pos.has(x)); return p.length ? p.reduce((s, x) => s + pos.get(x), 0) / p.length : 1e9; }; layer.sort((a, b) => bc(a) - bc(b)); }
    layer.forEach((n, i) => pos.set(n, i));
  });
  const cols = Math.min(nl, Math.max(2, Math.ceil(Math.sqrt(nl * 1.3)))), rows = Math.ceil(nl / cols);
  const wU = Ls.map((l) => Math.max(...l.map((n) => sz(n)[0])));
  const hV = Ls.map((l) => l.reduce((s, n) => s + sz(n)[1], 0) + gv * (l.length - 1));
  const rowH = [], rowU = [];
  for (let r = 0; r < rows; r++) { const idx = Ls.map((_, i) => i).filter((i) => Math.floor(i / cols) === r); rowH.push(Math.max(...idx.map((i) => hV[i]))); rowU.push(idx.reduce((s, i) => s + wU[i], 0) + gu * (idx.length - 1)); }
  const U = Math.max(...rowU), V = rowH.reduce((s, h) => s + h, 0) + gv * (rows - 1), cen = new Map();
  let v0 = 0;
  for (let r = 0; r < rows; r++) {
    let u0 = (U - rowU[r]) / 2;
    for (let l = r * cols; l < Math.min(nl, (r + 1) * cols); l++) {
      let v = v0 + (rowH[r] - hV[l]) / 2;
      for (const n of Ls[l]) { const s = sz(n); cen.set(n, [u0 + wU[l] / 2 - U / 2, v + s[1] / 2 - V / 2]); v += s[1] + gv; }
      u0 += wU[l] + gu;
    }
    v0 += rowH[r] + gv;
  }
  return { cen, U, V };
}

// Städte einer Insel: Leseband entlang x, Zeilenumbruch, leicht versetzt, Zeilen verspringen
function band(nodes, sz, gu, gv, dichte) {
  const n = nodes.length, rows = Math.max(1, Math.round(Math.sqrt(n / dichte))), per = Math.ceil(n / rows);
  const R = Array.from({ length: rows }, (_, r) => nodes.slice(r * per, (r + 1) * per)).filter((r) => r.length);
  const rowU = R.map((r) => r.reduce((a, k) => a + sz(k)[0], 0) + gu * (r.length - 1)), rowV = R.map((r) => Math.max(...r.map((k) => sz(k)[1])));
  const U = Math.max(...rowU), V = rowV.reduce((a, b) => a + b, 0) + gv * (R.length - 1), cen = new Map();
  let v0 = -V / 2;
  R.forEach((r, i) => { let u = -rowU[i] / 2 + (i % 2 ? 0.5 : -0.5) * gu * 0.6; for (const k of r) { const [w] = sz(k); cen.set(k, [u + w / 2 + (hash(k + 'bu') - 0.5) * gu * 0.55, v0 + rowV[i] / 2 + (hash(k + 'bv') - 0.5) * gv * 0.45]); u += w + gu; } v0 += rowV[i] + gv; });
  return { cen, U: U + gu * 0.6, V };
}

// Dichtes Packen in Lesereihenfolge. Element = eine oder mehrere Ellipsen (parts). Jedes nächste Element liegt im
// Winkelbereich [amin, amax] (Bildschirmgrad, je Element oder für alle) vom vorigen aus und in der Diagonale
// links oben -> rechts unten dahinter; sonst so kompakt wie möglich (Zielformat 1,8 : 1). zick > 0 bestraft zwei
// gleichgerichtete Schritte nacheinander (Zickzack statt Perlenschnur).
function pack(items, k, gap, zick = 0, amin = -15, amax = 105) {
  const scr = (p) => [p[0] - p[1], (p[0] + p[1]) / 2];
  const teile = (it) => it.parts || [{ dx: 0, dy: 0, ra: it.ra, rb: it.rb }];
  const ring = (it, at, n = 40) => teile(it).flatMap((q) => Array.from({ length: n }, (_, j) => [at[0] + q.dx + Math.cos(j * 2 * Math.PI / n) * (q.ra * k + gap / 2), at[1] + q.dy + Math.sin(j * 2 * Math.PI / n) * (q.rb * k + gap / 2)]));
  const drin = (p, it, at) => teile(it).some((q) => inEll(p, [at[0] + q.dx, at[1] + q.dy], q.ra * k + gap / 2, q.rb * k + gap / 2));
  const key = (at) => { const p = scr(at); return p[0] + p[1]; };
  const placed = [];
  for (const it of items) {
    if (!placed.length) { placed.push({ it, at: [0, 0] }); continue; }
    const n = placed.length, lo = Array.isArray(amin) ? amin[n] : amin, hi = Array.isArray(amax) ? amax[n] : amax;
    const vor = placed[n - 1].at, kPrev = key(vor);
    let best = null;
    for (const from of placed.map((q) => q.at)) for (let a = -90; a < 270; a += 15) {
      const r = a * Math.PI / 180, sx = Math.cos(r), sy = Math.sin(r), dir = [sy + sx / 2, sy - sx / 2];
      for (let t = 0; t < 2e4; t += 6) {
        const at = [from[0] + dir[0] * t, from[1] + dir[1] * t];
        const p0 = scr(vor), p1 = scr(at), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI;
        if (key(at) <= kPrev + 20 || ang < lo || ang > hi) continue;
        const R = ring(it, at);
        if (placed.some((q) => R.some((p) => drin(p, q.it, q.at)) || ring(q.it, q.at).some((p) => drin(p, it, at)))) continue;
        const S = [...placed.flatMap((q) => ring(q.it, q.at, 24)), ...ring(it, at, 24)].map(scr), xs = S.map((p) => p[0]), ys = S.map((p) => p[1]);
        const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
        let gerade = 0;
        if (n >= 2) { const p2 = scr(placed[n - 2].at), u = [p0[0] - p2[0], p0[1] - p2[1]], v = [p1[0] - p0[0], p1[1] - p0[1]]; gerade = Math.max(0, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1)) ** 2; }
        const score = Math.max(w / 1.8, h) ** 2 * (1 + zick * gerade) + t;
        if (!best || score < best.score) best = { score, at };
        break;
      }
    }
    if (!best) throw new Error(`karte-layout: kein Platz für ${it.id} im Winkel ${lo}…${hi}°`);
    placed.push({ it, at: best.at });
  }
  const E = placed.flatMap((q) => teile(q.it).map((t) => [q.at[0] + t.dx, q.at[1] + t.dy, t.ra * k, t.rb * k]));
  const x0 = Math.min(...E.map((e) => e[0] - e[2])), x1 = Math.max(...E.map((e) => e[0] + e[2])), y0 = Math.min(...E.map((e) => e[1] - e[3])), y1 = Math.max(...E.map((e) => e[1] + e[3]));
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cen = new Map();
  for (const q of placed) cen.set(q.it.id, [q.at[0] - cx, q.at[1] - cy]);
  return { cen, U: x1 - x0, V: y1 - y0 };
}

// Formen (Weltpunkte)
export function blob(cx, cy, ra, rb, seed, n = 56) { const a = []; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2, w = 1 + 0.07 * Math.sin(3 * t + seed) + 0.05 * Math.sin(5 * t + seed * 2) + 0.03 * Math.sin(9 * t + seed * 3); a.push([cx + Math.cos(t) * ra * w, cy + Math.sin(t) * rb * w]); } return a; }
export function anger(st, n = 48) { const a = st.U / 2 + 6, b = st.V / 2 + 6, sd = hash(st.k) * 10, o = [];
  for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), w = 1 + 0.035 * Math.sin(3 * t + sd) + 0.025 * Math.sin(5 * t + sd * 2);
    o.push([st.at[0] + a * w * Math.sign(c) * Math.sqrt(Math.abs(c)), st.at[1] + b * w * Math.sign(s) * Math.sqrt(Math.abs(s))]); } return o; }
function trim(ca, ra1, rb1, cb, ra2, rb2) { let t0 = 0, t1 = 1; const at = (t) => [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t];
  for (let i = 0; i <= 400; i++) { const t = i / 400; if (!inEll(at(t), ca, ra1 * 0.97, rb1 * 0.97)) { t0 = t; break; } }
  for (let i = 400; i >= 0; i--) { const t = i / 400; if (!inEll(at(t), cb, ra2 * 0.97, rb2 * 0.97)) { t1 = t; break; } }
  return [at(t0), at(t1)]; }
const chaikin = (q0) => { let q = q0; for (let it = 0; it < 3; it++) { const r = [q[0]]; for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1]; r.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } r.push(q[q.length - 1]); q = r; } return q; };
const quad = (pa, cp, pb, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [(1 - t) ** 2 * pa[0] + 2 * (1 - t) * t * cp[0] + t * t * pb[0], (1 - t) ** 2 * pa[1] + 2 * (1 - t) * t * cp[1] + t * t * pb[1]]; });

// ---------- Hauptfunktion ----------
export function karteLayout({ concepts, chapters, karte, titel }) {
  const M = MASS;
  const ORD = new Map(chapters.map((k, i) => [k, i]));
  const conc = new Map(concepts.map((c) => [c.id, { ...c, requires: (c.requires ?? []).filter((r) => concepts.some((o) => o.id === r)) }]));
  const cEdges = []; for (const c of conc.values()) for (const r of c.requires) cEdges.push([r, c.id]);
  const byCh = new Map(); for (const c of conc.values()) { if (!byCh.has(c.chapter)) byCh.set(c.chapter, []); byCh.get(c.chapter).push(c.id); }

  // Kontinente und Inseln aus den Daten
  const CONT = karte.kontinente.map((K) => ({ id: K.id, richtung: K.richtung, islands: K.inseln.map((I) => ({ id: I.id, ch: I.kapitel.filter((k) => byCh.has(k)) })).filter((I) => I.ch.length) }));
  const chap2isl = new Map(), islById = new Map(), isl2cont = new Map();
  for (const C of CONT) for (const I of C.islands) { islById.set(I.id, I); isl2cont.set(I.id, C); for (const k of I.ch) chap2isl.set(k, I); }

  // 1. Städte
  const city = new Map();
  for (const [k, ids] of byCh) {
    if (!chap2isl.has(k)) continue;
    const set = new Set(ids);
    const L = place(ids, cEdges.filter(([a, b]) => set.has(a) && set.has(b)), () => [M.haus, M.haus], M.hausAbstand, M.hausAbstand);
    for (const [n, c] of L.cen) L.cen.set(n, [c[0] - M.wzZusatz / 2, c[1]]);
    city.set(k, { k, U: L.U + 2 * M.stadtRand + M.wzZusatz, V: L.V + 2 * M.stadtRand, cen: L.cen, ids });
  }
  const chEdges = uniq(cEdges.map(([a, b]) => [conc.get(a).chapter, conc.get(b).chapter]).filter(([a, b]) => a !== b && city.has(a) && city.has(b)));

  // 2. Inseln
  for (const C of CONT) for (const I of C.islands) {
    const L = band([...I.ch].sort((a, b) => ORD.get(a) - ORD.get(b)), (k) => [city.get(k).U, city.get(k).V], M.stadtAbstand, M.stadtAbstand, 1.3);
    I.lay = L; I.ra = Math.max(90, (L.U / 2) * M.inselFaktor + M.inselRand); I.rb = Math.max(75, (L.V / 2) * M.inselFaktor + M.inselRand);
  }
  const islEdges = uniq(chEdges.map(([a, b]) => [chap2isl.get(a).id, chap2isl.get(b).id]).filter(([a, b]) => a !== b));

  // 3. Kontinente: Inseln nach Median der Buchreihenfolge, im Zickzack
  const median = (I) => { const o = I.ch.map((k) => ORD.get(k)).sort((a, b) => a - b), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
  for (const C of CONT) {
    C.islands.sort((a, b) => median(a) - median(b));
    C.lay = pack(C.islands, 1.12, 24, 0.35);
    C.parts = C.islands.map((I) => { const o = C.lay.cen.get(I.id), [ra, rb] = M.saum(I); return { dx: o[0], dy: o[1], ra, rb }; });
  }
  // 4. Welt: Kontinente in festen Richtungen, nach Inseln samt Saum gepackt
  { const lo = CONT.map((C) => C.richtung?.[0] ?? -15), hi = CONT.map((C) => C.richtung?.[1] ?? 105);
    const L = pack(CONT, 1.0, 30, 0, lo, hi); for (const C of CONT) C.at = L.cen.get(C.id); }
  for (const C of CONT) {
    for (const I of C.islands) { const o = C.lay.cen.get(I.id); I.at = [C.at[0] + o[0], C.at[1] + o[1]];
      for (const k of I.ch) { const o2 = I.lay.cen.get(k), cy = city.get(k); cy.at = [I.at[0] + o2[0], I.at[1] + o2[1]]; cy.isl = I;
        for (const id of cy.ids) { const o3 = cy.cen.get(id); conc.get(id).at = [cy.at[0] + o3[0] + (hash(id + 'j') - 0.5) * 10, cy.at[1] + o3[1] + (hash(id + 'k') - 0.5) * 10]; } } }
    const xs = C.islands.flatMap((I) => [I.at[0] - I.ra, I.at[0] + I.ra]), ys = C.islands.flatMap((I) => [I.at[1] - I.rb, I.at[1] + I.rb]);
    C.ra = (Math.max(...xs) - Math.min(...xs)) / 2 * 1.1 + 60; C.rb = (Math.max(...ys) - Math.min(...ys)) / 2 * 1.1 + 60;
    C.mid = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2];
  }
  const alleI = CONT.flatMap((C) => C.islands);
  const wzAnker = (cy) => [cy.at[0] + cy.U / 2 - 4, cy.at[1] - cy.V / 2 + 4 + M.wzSeite];

  // 5. Verkehrsnetz
  const NET = { nodes: new Map(), edges: [] }, LINKS = [], anleger = new Map();
  const addAn = (I, pt) => { const id = 'an:' + NET.nodes.size; NET.nodes.set(id, pt); if (!anleger.has(I.id)) anleger.set(I.id, []); anleger.get(I.id).push(id); return id; };
  for (const C of CONT) {
    const ids = C.islands.map((i) => i.id);
    const ueberDritte = (Ia, Ib, pa, pb) => C.islands.some((J) => J !== Ia && J !== Ib && [...Array(21).keys()].some((i) => inEll([pa[0] + (pb[0] - pa[0]) * i / 20, pa[1] + (pb[1] - pa[1]) * i / 20], J.at, J.ra * 1.3, J.rb * 1.35)));
    const kreuzt = (a, b) => { const Ia = islById.get(a), Ib = islById.get(b), [pa, pb] = trim(Ia.at, Ia.ra, Ia.rb, Ib.at, Ib.ra, Ib.rb); return Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) > 200 && ueberDritte(Ia, Ib, pa, pb); };
    const ie = reduce(ids, islEdges.filter(([x, y]) => ids.includes(x) && ids.includes(y))).filter(([a, b]) => !kreuzt(a, b));
    // jede Insel ans Netz: fehlt einer Insel jeder Bezug, verbindet die kürzeste Brücke sie mit dem Rest
    { const par = new Map(ids.map((k) => [k, k])), fnd = (k) => (par.get(k) === k ? k : (par.set(k, fnd(par.get(k))), par.get(k)));
      for (const [a, b] of ie) par.set(fnd(a), fnd(b));
      while (new Set(ids.map(fnd)).size > 1) { let best = null;
        for (const a of ids) for (const b of ids) if (fnd(a) !== fnd(b) && !kreuzt(a, b)) { const A = islById.get(a), B = islById.get(b), d = Math.hypot(A.at[0] - B.at[0], A.at[1] - B.at[1]) - Math.max(A.ra, A.rb) - Math.max(B.ra, B.rb); if (!best || d < best[2]) best = [a, b, d]; }
        if (!best) throw new Error(`karte-layout: Inseln in ${C.id} lassen sich nicht verbinden`);
        ie.push([best[0], best[1]]); par.set(fnd(best[0]), fnd(best[1])); } }
    for (const [a, b] of ie) { const Ia = islById.get(a), Ib = islById.get(b);
      let [pa, pb] = trim(Ia.at, Ia.ra, Ia.rb, Ib.at, Ib.ra, Ib.rb), Lb = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
      if (Lb < 34) { const u = [Ib.at[0] - Ia.at[0], Ib.at[1] - Ia.at[1]], L = Math.hypot(...u), m = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2]; pa = [m[0] - u[0] / L * 17, m[1] - u[1] / L * 17]; pb = [m[0] + u[0] / L * 17, m[1] + u[1] / L * 17]; Lb = 34; }
      const art = Lb > 200 ? 'faehre' : 'bruecke';
      if (art === 'faehre' && ueberDritte(Ia, Ib, pa, pb)) continue;
      const A = addAn(Ia, pa), B = addAn(Ib, pb);
      LINKS.push({ art, a: Ia.id, b: Ib.id, pts: [pa, pb] }); NET.edges.push({ a: A, b: B, art: art === 'bruecke' ? 'gleis' : 'wasser', pts: [pa, pb] });
    }
  }
  const contEdges = uniq(islEdges.map(([a, b]) => [isl2cont.get(a).id, isl2cont.get(b).id]).filter(([a, b]) => a !== b));
  for (const [a, b] of reduce(CONT.map((c) => c.id), contEdges)) {
    const Ca = CONT.find((c) => c.id === a), Cb = CONT.find((c) => c.id === b);
    let best = null; for (const Ia of Ca.islands) for (const Ib of Cb.islands) { const d = Math.hypot(Ia.at[0] - Ib.at[0], Ia.at[1] - Ib.at[1]) - Math.max(Ia.ra, Ia.rb) - Math.max(Ib.ra, Ib.rb); if (!best || d < best.d) best = { d, Ia, Ib }; }
    const { Ia, Ib } = best, [pa, pb] = trim(Ia.at, Ia.ra * 1.06, Ia.rb * 1.06, Ib.at, Ib.ra * 1.06, Ib.rb * 1.06);
    const dx = pb[0] - pa[0], dy = pb[1] - pa[1], L = Math.hypot(dx, dy) || 1, off = 50 * (CONT.indexOf(Cb) - CONT.indexOf(Ca) === 2 ? -1 : 1), cp = [(pa[0] + pb[0]) / 2 - (dy / L) * off, (pa[1] + pb[1]) / 2 + (dx / L) * off];
    const pts = quad(pa, cp, pb, 40), A = addAn(Ia, pa), B = addAn(Ib, pb);
    LINKS.push({ art: 'schiff', a: Ia.id, b: Ib.id, pts }); NET.edges.push({ a: A, b: B, art: 'wasser', pts });
  }
  const railW = [];
  for (const C of CONT) for (const I of C.islands) gleise(I, reduce(I.ch, chEdges.filter(([x, y]) => I.ch.includes(x) && I.ch.includes(y))));

  // Gleise einer Insel: Bahnhof je Stadt, Anleger an der nächsten Stadt, Insel zusammenhängend; Wegsuche auf dem
  // Gitter durch die Gassen (geteilte Felder billig, Kurven und Nachbarschaft teuer → Bündelung), dann geglättet.
  function gleise(I, kanten) {
    const g = M.gitter, x0 = I.at[0] - I.ra, y0 = I.at[1] - I.rb, nx = Math.ceil((2 * I.ra) / g) + 1, ny = Math.ceil((2 * I.rb) / g) + 1;
    const X = (i) => x0 + i * g, Y = (j) => y0 + j * g, id = (i, j) => j * nx + i;
    const cities = I.ch.map((k) => city.get(k)), cityIdx = new Map(I.ch.map((k, n) => [k, n]));
    const isAn = (k) => k.startsWith('an:'), pos = (k) => (isAn(k) ? NET.nodes.get(k) : city.get(k).at), d2 = (a, b) => Math.hypot(pos(a)[0] - pos(b)[0], pos(a)[1] - pos(b)[1]);
    const lands = anleger.get(I.id) ?? [];
    let edges = [...kanten, ...lands.map((l) => [I.ch.reduce((m, k) => (d2(k, l) < d2(m, l) ? k : m), I.ch[0]), l])];
    { const keys = [...I.ch, ...lands], par = new Map(keys.map((k) => [k, k])), fnd = (k) => (par.get(k) === k ? k : (par.set(k, fnd(par.get(k))), par.get(k)));
      for (const [a, b] of edges) par.set(fnd(a), fnd(b));
      while (new Set(keys.map(fnd)).size > 1) { let best = null;
        for (const a of keys) for (const b of keys) if (fnd(a) !== fnd(b) && !isAn(a) && !isAn(b)) { const d = d2(a, b); if (!best || d < best[2]) best = [a, b, d]; }
        if (!best) break; edges.push([best[0], best[1]]); par.set(fnd(best[0]), fnd(best[1])); } }
    const inPlot = (x, y, c, m = 3) => Math.abs(x - c.at[0]) < c.U / 2 + m && Math.abs(y - c.at[1]) < c.V / 2 + m;
    const plotOf = new Int16Array(nx * ny).fill(-1), free = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = X(i), y = Y(j), n = cities.findIndex((c) => inPlot(x, y, c)); plotOf[id(i, j)] = n; free[id(i, j)] = n < 0 && inEll([x, y], I.at, I.ra * 0.86, I.rb * 0.86) ? 1 : 0; }
    const used = new Uint8Array(nx * ny), D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const ok = (a, b) => a >= 0 && b >= 0 && a < nx && b < ny;
    const nearPlot = (i, j) => D.some(([di, dj]) => ok(i + di, j + dj) && plotOf[id(i + di, j + dj)] >= 0);
    const ports = (n) => { const out = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (free[id(i, j)]) for (const [di, dj] of D) if (ok(i + di, j + dj) && plotOf[id(i + di, j + dj)] === n) { out.push([i, j, di, dj]); break; } return out; };
    const naechstesFeld = (p) => { let best = null; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (free[id(i, j)]) { const d = Math.hypot(X(i) - p[0], Y(j) - p[1]); if (!best || d < best[0]) best = [d, i, j]; } return best; };
    // Bahnhof: auf der Seite, die im Mittel zu den verbundenen Nachbarn zeigt
    const station = new Map();
    for (const c of cities) { let sx = 0, sy = 0;
      for (const [a, b] of edges) { const o = a === c.k ? b : b === c.k ? a : null; if (!o) continue; const q = pos(o), L = Math.hypot(q[0] - c.at[0], q[1] - c.at[1]) || 1; sx += (q[0] - c.at[0]) / L; sy += (q[1] - c.at[1]) / L; }
      if (!sx && !sy) continue;
      let best = null;
      for (const [ux, uy] of D) { const f = naechstesFeld([c.at[0] + ux * (c.U / 2 + 7), c.at[1] + uy * (c.V / 2 + 7)]), sc = ux * sx + uy * sy;
        if (f && f[0] < 12 && (!best || sc > best.sc)) best = { sc, i: f[1], j: f[2], di: -ux, dj: -uy }; }
      if (best) station.set(c.k, best); }
    const ziele = (k) => { if (isAn(k)) { const f = naechstesFeld(pos(k)); return f ? [[f[1], f[2], 0, 0]] : []; } const s = station.get(k); return s ? [[s.i, s.j, s.di, s.dj]] : ports(cityIdx.get(k)); };
    const order = edges.map(([a, b]) => [a, b, d2(a, b)]).sort((p, q) => p[2] - q[2] || (p[0] + p[1] < q[0] + q[1] ? -1 : 1));
    const ecken = (cells) => { const p = cells.map((c) => [X(c % nx), Y((c / nx) | 0)]), o = [p[0]];
      for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1]; if ((b[0] - a[0]) * (c[1] - b[1]) !== (b[1] - a[1]) * (c[0] - b[0])) o.push(b); }
      o.push(p[p.length - 1]); return o; };
    const nid = (k, pt) => { if (isAn(k)) return k; if (!NET.nodes.has('st:' + k)) NET.nodes.set('st:' + k, pt); return 'st:' + k; };
    for (const [a, b] of order) {
      const src = ziele(a), tgt = new Map(ziele(b).map(([i, j, di, dj]) => [id(i, j), [di, dj]]));
      let cells = null;
      if (src.length && tgt.size) {
        const N = nx * ny * 4, dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), heap = [];
        const push = (d, st) => { heap.push([d, st]); let q = heap.length - 1; while (q) { const p = (q - 1) >> 1; if (heap[p][0] <= heap[q][0]) break; [heap[p], heap[q]] = [heap[q], heap[p]]; q = p; } };
        const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let q = 0; for (;;) { const l = 2 * q + 1, r = l + 1; let m = q; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === q) break; [heap[m], heap[q]] = [heap[q], heap[m]]; q = m; } } return top; };
        for (const [i, j, di, dj] of src) for (let dir = 0; dir < 4; dir++) { if ((di || dj) && !(D[dir][0] === -di && D[dir][1] === -dj)) continue; const st = id(i, j) * 4 + dir; dist[st] = 0; push(0, st); }
        let end = -1;
        while (heap.length) { const [d, st] = pop(); if (d > dist[st]) continue; const c = st >> 2, dir = st & 3, i = c % nx, j = (c / nx) | 0;
          if (tgt.has(c)) { end = st; break; }
          for (let nd = 0; nd < 4; nd++) { if (nd === ((dir + 2) & 3)) continue; const u = i + D[nd][0], v = j + D[nd][1]; if (!ok(u, v) || !free[id(u, v)]) continue;
            const cc = id(u, v); let w = used[cc] ? 0.3 : 1; if (!used[cc] && D.some(([p, q]) => ok(u + p, v + q) && used[id(u + p, v + q)])) w += 1.2; if (nearPlot(u, v)) w += 0.6; if (nd !== dir) w += 7;
            const ns = cc * 4 + nd; if (d + w < dist[ns]) { dist[ns] = d + w; prev[ns] = st; push(d + w, ns); } } }
        if (end >= 0) { cells = []; for (let st = end; st >= 0; st = prev[st]) cells.push(st >> 2); cells.reverse(); for (const c of cells) used[c] = 1; }
      }
      let pts, e0, eN;
      if (cells) {
        const first = src.find(([i, j]) => id(i, j) === cells[0]), last = tgt.get(cells[cells.length - 1]), c0 = cells[0], cN = cells[cells.length - 1];
        e0 = isAn(a) ? pos(a) : [X(c0 % nx) + first[2] * g * 0.9, Y((c0 / nx) | 0) + first[3] * g * 0.9];
        eN = isAn(b) ? pos(b) : [X(cN % nx) + last[0] * g * 0.9, Y((cN / nx) | 0) + last[1] * g * 0.9];
        pts = chaikin([e0, ...ecken(cells), eN]);
      } else { e0 = pos(a); eN = pos(b); pts = [e0, eN]; }
      NET.edges.push({ a: nid(a, e0), b: nid(b, eN), art: 'gleis', pts });
      for (let i = 1; i < pts.length; i++) railW.push([pts[i - 1], pts[i]]);
    }
  }

  // 6. Plätze für Wunder und Schatzinsel (immer reserviert)
  const plaetze = [];
  { const frei = (p, r) => !alleI.some((I) => inEll(p, I.at, M.saum(I)[0] + r, M.saum(I)[1] + r)) && !plaetze.some((w) => Math.hypot(w.at[0] - p[0], w.at[1] - p[1]) < w.r + r);
    const mitte = [CONT.reduce((a, C) => a + C.at[0], 0) / CONT.length, CONT.reduce((a, C) => a + C.at[1], 0) / CONT.length];
    const suche = (von, dir, r) => { const L = Math.hypot(...dir) || 1; for (let t = 0; t < 6000; t += 10) { const p = [von[0] + dir[0] / L * t, von[1] + dir[1] / L * t]; if (frei(p, r)) return p; } throw new Error('karte-layout: kein Platz im Meer'); };
    for (const C of CONT) { const d = [C.at[0] - mitte[0], C.at[1] - mitte[1]]; plaetze.push({ id: C.id, art: 'wunder', at: suche(C.at, Math.hypot(...d) > 1 ? d : [-1, 1], M.wunderR), r: M.wunderR }); }
    plaetze.push({ id: 'schatz', art: 'schatz', at: suche(mitte, [-0.3, 1], M.schatzR), r: M.schatzR }); }

  // 7. Dekor mit festem Schwellwert t: Zur Laufzeit farbig, wenn t < Stand der Umgebung; blass (Skizze), wenn
  //    `blass` und die Umgebung noch wenig gelernt ist. Abstand zu Städten, Wahrzeichen und Gleisen.
  const dekor = [];
  const rects = [...city.values()].map((c) => ({ x0: c.at[0] - c.U / 2 - 6, x1: c.at[0] + c.U / 2 + 6, y0: c.at[1] - c.V / 2 - 6, y1: c.at[1] + c.V / 2 + 6 }));
  const belegt = (x, y) => railW.some((r) => segDist(x, y, r) < 10) || rects.some((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1);
  const ART = { nadel: ['tanne-dunkel', 'tanne', 'fichte-blau', 'fichte-hell'], laub: ['laub-hell', 'laub', 'laub-breit'], busch: ['busch', 'busch-beeren', 'busch-dunkel'], blumen: ['blumen-gelb', 'blumen-rosa'] };
  for (const I of alleI) {
    const rnd = folge('dekor:' + I.id), area = Math.PI * I.ra * I.rb, tr = [];
    const samp = () => { const t = rnd() * 6.283, rf = Math.sqrt(rnd()) * 0.8; return [I.at[0] + Math.cos(t) * I.ra * rf, I.at[1] + Math.sin(t) * I.rb * rf]; };
    const haine = Array.from({ length: Math.max(2, Math.round(area / 45000)) }, samp);
    const wald = () => { if (rnd() < 0.3) return samp(); const h = haine[Math.floor(rnd() * haine.length)], r = Math.abs((rnd() + rnd() + rnd() - 1.5) * 55), t = rnd() * 6.283, p = [h[0] + Math.cos(t) * r, h[1] + Math.sin(t) * r * 0.8]; return inEll(p, I.at, I.ra * 0.85, I.rb * 0.85) ? p : samp(); };
    const add = (art, p, s) => dekor.push({ art, at: rp(p), t: Math.round(rnd() * 1000) / 1000, blass: rnd() < 0.5 ? 1 : 0, s: Math.round(s * 100) / 100 });
    for (let i = 0, n = area / 3600; i < n * 6 && tr.length < n; i++) { const p = wald(); if (belegt(...p) || tr.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 17)) continue; tr.push(p);
      const liste = rnd() < 0.6 ? ART.nadel : ART.laub; add(liste[Math.floor(rnd() * liste.length)], p, 0.85 + rnd() * 0.25); }
    const streu = (div, liste, s) => { for (let i = 0, n = area / div; i < n; i++) { const p = samp(); if (!belegt(...p)) add(liste[Math.floor(rnd() * liste.length)], p, s); } };
    streu(5200, ART.busch, 0.8); streu(2600, ART.blumen, 0.7); streu(5200, ['gras'], 0.8); streu(9000, ['steine'], 0.8); streu(14000, ['pilz'], 0.8);
  }
  // Wasser: Seerosen im Saum, Felsen draußen, je Kontinent ein Tentakel; t = Reihenfolge, sichtbar wenn t < Stand des Kontinents
  for (const C of CONT) {
    const rnd = folge('wasser:' + C.id), imLand = (p, f) => C.islands.some((I) => inEll(p, I.at, I.ra * f, I.rb * f)), imSaum = (p) => C.islands.some((I) => inEll(p, I.at, ...M.saum(I)));
    for (let i = 0; i < 60; i++) { const t = rnd() * 6.283, rf = Math.sqrt(rnd()) * 0.92, p = [C.mid[0] + Math.cos(t) * C.ra * rf, C.mid[1] + Math.sin(t) * C.rb * rf], art = ['seerose', 'seerose-klein', 'seerose-bluete', 'seerose-bluete-klein'][Math.floor(rnd() * 4)];
      if (!imLand(p, 1.2) && imSaum(p)) dekor.push({ art, at: rp(p), t: Math.round((i / 60) * 1000) / 1000, wasser: C.id, s: 0.5 }); }
    for (let i = 0; i < 10; i++) { const t = rnd() * 6.283, rf = 0.8 + rnd() * 0.15, p = [C.mid[0] + Math.cos(t) * C.ra * rf, C.mid[1] + Math.sin(t) * C.rb * rf];
      if (!imLand(p, 1.2) && !plaetze.some((w) => Math.hypot(w.at[0] - p[0], w.at[1] - p[1]) < w.r)) dekor.push({ art: i % 2 ? 'fels' : 'fels-klein', at: rp(p), t: Math.round((i / 10) * 1000) / 1000, wasser: C.id, s: 0.7 }); }
    for (let i = 0; i < 400; i++) { const t = rnd() * 6.283, rf = 0.82 + rnd() * 0.1, p = [C.mid[0] + Math.cos(t) * C.ra * rf, C.mid[1] + Math.sin(t) * C.rb * rf];
      if (!imLand(p, 1.25)) { dekor.push({ art: 'tentakel', at: rp(p), t: 0.3, wasser: C.id, s: 1 }); break; } }
  }

  // 8. Schilder (Bildschirmmaß der Karte, Schriftgröße wie im Prototyp): Kontinent über seinem obersten Saum, Insel über
  //    ihrem Umriss, Stadtschild unter der vorderen Spitze; Stadtschilder weichen erst seitlich, dann nach unten aus,
  //    gegen Schilder, Wahrzeichen, Gleise, Brücken und Routen.
  const wEst = (t, fs) => t.length * fs * 0.56 + 10;
  const placed = [], schilder = { kontinente: {}, inseln: {}, staedte: {} };
  for (const C of CONT) {
    let top = [0, 1e9]; for (const I of C.islands) for (const p of blob(I.at[0], I.at[1], ...M.saum(I), I.id.length * 3)) { const q = P(...p); if (q[1] < top[1]) top = q; }
    const name = titel.kontinent(C.id), w = wEst(name, 42) + 30;
    schilder.kontinente[C.id] = { x: r1(top[0]), y: r1(top[1] - 24), fs: 42 }; placed.push({ x: top[0] - w / 2, y: top[1] - 60, w, h: 44 });
    for (const I of C.islands) { let t2 = [0, 1e9]; for (const p of blob(I.at[0], I.at[1], I.ra, I.rb, I.id.length * 2)) { const q = P(...p); if (q[1] < t2[1]) t2 = q; }
      const iw = wEst(titel.insel(I.id), 26); schilder.inseln[I.id] = { x: r1(t2[0]), y: r1(t2[1] - 8), fs: 26 }; placed.push({ x: t2[0] - iw / 2, y: t2[1] - 36, w: iw, h: 34 }); }
  }
  for (const cy of city.values()) { const a = P(...wzAnker(cy)); placed.push({ x: a[0] - 48, y: a[1] - 150, w: 96, h: 150 }); }
  const segPts = [];
  const segAdd = (pts) => { for (let i = 1; i < pts.length; i++) { const a = P(...pts[i - 1]), b = P(...pts[i]), L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t <= L; t += 4) segPts.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); } };
  for (const e of NET.edges) segAdd(e.pts);
  const liste = [...city.values()].map((cy) => { const a = P(cy.at[0] + cy.U / 2 - 4, cy.at[1] + cy.V / 2 - 4); const t = titel.kapitel(cy.k); return { k: cy.k, ax: a[0], ay: a[1], t: t.length > 26 ? t.slice(0, 25) + '…' : t }; }).sort((p, q) => p.ax - q.ax || (p.k < q.k ? -1 : 1));
  for (const it of liste) {
    const w = wEst(it.t, 11) + 6, h = 30; let x, y;
    const hitR = () => placed.some((r) => x < r.x + r.w + 3 && x + w + 3 > r.x && y < r.y + r.h + 3 && y + h + 3 > r.y);
    const hitS = () => segPts.some(([px, py]) => px > x - 3 && px < x + w + 3 && py > y - 3 && py < y + h + 3);
    const cand = []; for (let n = 0; n < 15; n++) for (const dx of [0, -0.45, 0.45, -0.9, 0.9]) cand.push([it.ax - w / 2 + dx * w, it.ay + 4 + n * (h + 3)]);
    cand.sort((p, q) => Math.hypot(p[0] + w / 2 - it.ax, p[1] - it.ay) - Math.hypot(q[0] + w / 2 - it.ax, q[1] - it.ay));
    [x, y] = cand.find(([cx, cy2]) => { x = cx; y = cy2; return !hitR() && !hitS(); }) ?? cand.find(([cx, cy2]) => { x = cx; y = cy2; return !hitR(); }) ?? cand[0];
    placed.push({ x, y, w, h });
    schilder.staedte[it.k] = { x: r1(x), y: r1(y), w: r1(w), h, ax: r1(it.ax), ay: r1(it.ay), text: it.t };
  }

  // Hülle in Bildschirmmaß (Inseln samt Saum, Plätze, Kontinentschilder)
  const H = [];
  for (const I of alleI) for (const p of blob(I.at[0], I.at[1], ...M.saum(I), I.id.length * 3)) H.push(P(...p));
  for (const w of plaetze) for (let i = 0; i < 8; i++) H.push(P(w.at[0] + Math.cos(i * Math.PI / 4) * w.r, w.at[1] + Math.sin(i * Math.PI / 4) * w.r, i < 4 ? 160 : 0));
  for (const [id, s] of Object.entries(schilder.kontinente)) { const w = wEst(titel.kontinent(id), 42); H.push([s.x - w / 2 - 40, s.y - 56], [s.x + w / 2 + 20, s.y - 56]); }
  const hx = H.map((p) => p[0]), hy = H.map((p) => p[1]);

  return {
    v: KARTE_VERSION,
    huelle: { x0: r1(Math.min(...hx) - 90), y0: r1(Math.min(...hy) - 90), x1: r1(Math.max(...hx) + 90), y1: r1(Math.max(...hy) + 90) },
    kontinente: CONT.map((C) => ({ id: C.id, inseln: C.islands.map((I) => I.id), schild: schilder.kontinente[C.id] })),
    inseln: alleI.map((I) => ({ id: I.id, kontinent: isl2cont.get(I.id).id, at: rp(I.at), ra: r1(I.ra), rb: r1(I.rb), saum: M.saum(I).map(r1), seed: I.id.length * 2, kapitel: I.ch, schild: schilder.inseln[I.id] })),
    staedte: [...city.values()].sort((a, b) => ORD.get(a.k) - ORD.get(b.k)).map((cy) => ({
      k: cy.k, insel: cy.isl.id, at: rp(cy.at), U: r1(cy.U), V: r1(cy.V), flaeche: anger(cy).map(rp),
      wahrzeichen: { name: karte.wahrzeichen?.[cy.k]?.kennung ?? null, at: rp(wzAnker(cy)), seite: M.wzSeite },
      bahnhof: NET.nodes.has('st:' + cy.k) ? 'st:' + cy.k : null, schild: schilder.staedte[cy.k],
    })),
    haeuser: [...conc.values()].filter((c) => c.at).map((c) => ({ id: c.id, k: c.chapter, at: rp(c.at), dach: hash(c.id + 'x') >= 0.5 ? 'flach' : hash(c.id + 'v') < 0.5 ? 'quer' : 'sattel' })),
    stadtwege: cEdges.filter(([a, b]) => conc.get(a).chapter === conc.get(b).chapter && conc.get(a).at).map(([a, b]) => { const pa = conc.get(a).at, pb = conc.get(b).at; return { a, b, pts: quad(pa, [pb[0], pa[1]], pb, 8).map(rp) }; }),
    netz: {
      knoten: Object.fromEntries([...NET.nodes].map(([k, p]) => [k, rp(p)])),
      kanten: NET.edges.map((e) => ({ a: e.a, b: e.b, art: e.art, pts: e.pts.filter((_, i) => i % 2 === 0 || i === e.pts.length - 1).map(rp) })),
    },
    verbindungen: LINKS.map((l) => ({ art: l.art, a: l.a, b: l.b, pts: l.pts.map(rp) })),
    plaetze: plaetze.map((w) => ({ id: w.id, art: w.art, at: rp(w.at), r: w.r })),
    dekor,
  };
}
