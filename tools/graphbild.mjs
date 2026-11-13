// Kapitelgraph als Zeichnung: die Konzepte eines Kapitels, geschichtet von oben (Grundlage) nach unten
// (baut darauf auf), mit ihren Anschlüssen an andere Kapitel. Der ganze Graph ist nicht planar, der
// Kapitelgraph auch nicht; die Ausschnitte je Kapitel lassen sich kreuzungsfrei zeichnen, und
// test/graphbild.test.mjs verlangt das für jedes Kapitel.
//
// Vorgehen nach Sugiyama: Schichten (vier Varianten, die beste gewinnt), Hilfsknoten auf langen
// Kanten, Reihenfolge je Schicht per Baryzentrum mit Neustarts und Nachbartausch, x-Lage nach der
// Prioritätsmethode. Ausgabe: SVG mit foreignObject für die Karten, damit Formeln (KaTeX-HTML) und
// Umbrüche wie im Rest der Seite aussehen. Kein Skript, keine Anfrage. Die Kartenhöhen sind aus der
// Zeichenzahl geschätzt, weil der Bau keine Schrift messen kann.

const W = { inner: 172, outer: 150, dummy: 0 };
const GAP_X = 22;
const GAP_Y = 46;
const LINE = 17;
const SMALL = 14;
const PAD_Y = { inner: 20, outer: 14 }; // Innenabstand plus Rahmen
const CHARS = { inner: 18, outer: 18, klein: 25 };
// Innenbreite des Kastens auf der Review-Seite: 60rem Spalte minus Innenabstand (902 px), minus
// Rand der Zeichnung in svg() (2 · 6 px), mit etwas Luft.
export const MAX_W = 880;

// Deterministischer Zufall, damit jeder Bau dieselbe Zeichnung liefert.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

// Geschätzte Zeilenzahl; Wörter, die länger als eine Zeile sind, trennt der Browser (hyphens: auto).
function wrap(text, chars) {
  let ln = 1;
  let cur = 0;
  for (const w of text.split(/\s+/)) {
    if (cur && cur + 1 + w.length > chars) { ln++; cur = 0; }
    cur += (cur ? 1 : 0) + w.length;
    while (cur > chars) { ln++; cur -= chars; }
  }
  return ln;
}

// Knoten: die Konzepte des Kapitels und fremde Konzepte, die an mehr als einem davon hängen. Ein
// fremdes Konzept, das nur an einem hängt, steht klein in dessen Karte (vor: Voraussetzung aus einem
// anderen Kapitel, nach: baut darauf auf); mit fold auch die übrigen. Als eigene Knoten machten diese
// Blätter die Zeichnung bis zu 2800 px breit, und mit Kanten nur nach unten ließen sie sich nicht
// immer kreuzungsfrei unterbringen.
export function chapterGraph(concepts, chapter, { text, fold = false }) {
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const inner = concepts.filter((c) => c.chapter === chapter);
  const isInner = new Set(inner.map((c) => c.id));
  const raw = [];
  for (const c of concepts) for (const r of c.requires) if (isInner.has(c.id) || isInner.has(r)) raw.push([r, c.id]);
  const touch = new Map();
  for (const [a, b] of raw) for (const [o, i] of [[a, b], [b, a]]) {
    if (isInner.has(o)) continue;
    if (!touch.has(o)) touch.set(o, new Set());
    touch.get(o).add(i);
  }
  const shared = (o) => !fold && touch.get(o).size > 1;
  const nodes = new Map(inner.map((c) => [c.id, { id: c.id, kind: 'inner', concept: c, vor: [], nach: [] }]));
  for (const [o] of touch) if (shared(o)) nodes.set(o, { id: o, kind: 'outer', concept: byId.get(o) });
  const edges = [];
  for (const [a, b] of raw) {
    const outer = isInner.has(a) ? (isInner.has(b) ? null : b) : a;
    if (outer && !shared(outer)) {
      if (outer === a) nodes.get(b).vor.push(byId.get(a));
      else nodes.get(a).nach.push(byId.get(b));
    } else edges.push([a, b]);
  }
  for (const n of nodes.values()) {
    const title = wrap(text(n.concept), CHARS[n.kind]) * LINE;
    if (n.kind === 'outer') n.h = PAD_Y.outer + title + SMALL;
    else {
      const small = [...n.vor, ...n.nach].reduce((s, c) => s + wrap(`↑ ${text(c)}`, CHARS.klein) * SMALL, 0);
      n.h = PAD_Y.inner + title + small + (small ? 4 : 0);
    }
  }
  return { nodes: [...nodes.values()], edges };
}

// Erst mit gemeinsamen fremden Konzepten als eigenen Knoten; bleibt dabei eine Kreuzung, alle falten.
export function chapterLayout(concepts, chapter, { text, seed = 1 }) {
  const open = layout(chapterGraph(concepts, chapter, { text }), { seed });
  return open.crossings ? { ...layout(chapterGraph(concepts, chapter, { text, fold: true }), { seed }), folded: true } : open;
}

// Schichten in vier Varianten; layout() nimmt die mit den wenigsten Kreuzungen, dann die schmalste.
// Nicht jede Schichtung eines planaren Graphen lässt sich kreuzungsfrei zeichnen.
//   0: längster Weg von oben, jede Quelle direkt über ihr höchstes Kind
//   1: längster Weg von oben
//   2: längster Weg von unten
//   3: wie 2, jede Senke direkt unter ihren tiefsten Elternknoten
function layering(ids, edges, variant) {
  const preds = new Map(ids.map((id) => [id, []]));
  const succs = new Map(ids.map((id) => [id, []]));
  for (const [a, b] of edges) { preds.get(b).push(a); succs.get(a).push(b); }
  const layer = new Map();
  const fromTop = variant < 2;
  const ins = fromTop ? preds : succs;
  const visit = (v) => {
    if (!layer.has(v)) layer.set(v, ins.get(v).length ? 1 + Math.max(...ins.get(v).map(visit)) : 0);
    return layer.get(v);
  };
  ids.forEach(visit);
  if (!fromTop) for (const v of ids) layer.set(v, -layer.get(v));
  if (variant === 0) for (const v of ids) if (!preds.get(v).length && succs.get(v).length) layer.set(v, Math.min(...succs.get(v).map((s) => layer.get(s))) - 1);
  if (variant === 3) for (const v of ids) if (!succs.get(v).length && preds.get(v).length) layer.set(v, Math.max(...preds.get(v).map((p) => layer.get(p))) + 1);
  const min = Math.min(...layer.values());
  for (const v of ids) layer.set(v, layer.get(v) - min);
  return layer;
}

function crossings(layers, down) {
  let n = 0;
  for (let i = 0; i + 1 < layers.length; i++) {
    const pos = new Map(layers[i + 1].map((v, k) => [v, k]));
    const es = [];
    layers[i].forEach((v, k) => { for (const w of down.get(v)) es.push([k, pos.get(w)]); });
    for (let a = 0; a < es.length; a++) for (let b = a + 1; b < es.length; b++) {
      if ((es[a][0] - es[b][0]) * (es[a][1] - es[b][1]) < 0) n++;
    }
  }
  return n;
}

function orderLayers(layers, down, up, seed, restarts = 400) {
  const rand = rng(seed);
  const bary = (v, nb, posOf) => {
    const ns = nb.get(v);
    return ns.length ? ns.reduce((s, w) => s + posOf.get(w), 0) / ns.length : null;
  };
  const sweep = (ls, i, ref, nb) => {
    const posOf = new Map(ls[ref].map((v, k) => [v, k]));
    const cur = ls[i];
    const b = cur.map((v, k) => [v, bary(v, nb, posOf) ?? k]);
    b.sort((x, y) => x[1] - y[1]);
    ls[i] = b.map((x) => x[0]);
  };
  let best = null;
  let bestC = Infinity;
  for (let restart = 0; restart < restarts && bestC > 0; restart++) {
    const ls = layers.map((l) => (restart ? [...l].sort(() => rand() - 0.5) : [...l]));
    for (let it = 0; it < 16; it++) {
      for (let i = 1; i < ls.length; i++) sweep(ls, i, i - 1, up);
      for (let i = ls.length - 2; i >= 0; i--) sweep(ls, i, i + 1, down);
      const c = crossings(ls, down);
      if (c < bestC) { bestC = c; best = ls.map((l) => [...l]); }
      if (!c) break;
    }
    // Nachbartausch, solange er Kreuzungen spart.
    let ls2 = best.map((l) => [...l]);
    let improved = bestC > 0;
    while (improved) {
      improved = false;
      for (let i = 0; i < ls2.length; i++) for (let k = 0; k + 1 < ls2[i].length; k++) {
        const before = crossings(ls2, down);
        [ls2[i][k], ls2[i][k + 1]] = [ls2[i][k + 1], ls2[i][k]];
        if (crossings(ls2, down) < before) improved = true;
        else [ls2[i][k], ls2[i][k + 1]] = [ls2[i][k + 1], ls2[i][k]];
      }
    }
    const c2 = crossings(ls2, down);
    if (c2 < bestC) { bestC = c2; best = ls2; }
  }
  return { layers: best, crossings: bestC };
}

// x-Lage nach der Prioritätsmethode (Sugiyama): Schicht für Schicht rückt jeder Knoten zum Mittel
// seiner Nachbarn in der Bezugsschicht, Hilfsknoten zuerst (damit lange Kanten gerade laufen), dann
// nach Zahl der Nachbarn. Ein Knoten schiebt nur Knoten niedrigerer Priorität vor sich her.
function place(layers, width, down, up, gapX = GAP_X) {
  const x = new Map();
  const sep = (a, b) => (width(a) + width(b)) / 2 + (width(a) && width(b) ? gapX : (width(a) || width(b) ? gapX * 0.8 : gapX / 2));
  for (const l of layers) {
    let cur = 0;
    l.forEach((v, k) => { if (k) cur += sep(l[k - 1], v); x.set(v, cur); });
    for (const v of l) x.set(v, x.get(v) - cur / 2);
  }
  const pass = (i, nb) => {
    const l = layers[i];
    const prio = l.map((v, k) => [k, width(v) ? nb.get(v).length : 1e6]);
    prio.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    const fixed = new Array(l.length).fill(false);
    for (const [k] of prio) {
      const ns = nb.get(l[k]);
      if (!ns.length) { fixed[k] = true; continue; }
      const want = ns.reduce((s, w) => s + x.get(w), 0) / ns.length;
      let hi = Infinity;
      let lo = -Infinity;
      for (let j = k + 1, d = 0; j < l.length; j++) { d += sep(l[j - 1], l[j]); if (fixed[j]) { hi = x.get(l[j]) - d; break; } }
      for (let j = k - 1, d = 0; j >= 0; j--) { d += sep(l[j], l[j + 1]); if (fixed[j]) { lo = x.get(l[j]) + d; break; } }
      x.set(l[k], Math.max(lo, Math.min(hi, want)));
      fixed[k] = true;
      for (let j = k + 1; j < l.length && !fixed[j]; j++) x.set(l[j], Math.max(x.get(l[j]), x.get(l[j - 1]) + sep(l[j - 1], l[j])));
      for (let j = k - 1; j >= 0 && !fixed[j]; j--) x.set(l[j], Math.min(x.get(l[j]), x.get(l[j + 1]) - sep(l[j], l[j + 1])));
    }
  };
  const both = new Map([...down.keys()].map((v) => [v, [...up.get(v), ...down.get(v)]]));
  for (let i = 1; i < layers.length; i++) pass(i, up);
  for (let i = layers.length - 2; i >= 0; i--) pass(i, down);
  for (let i = 1; i < layers.length; i++) pass(i, up);
  for (let r = 0; r < 2; r++) for (let i = 0; i < layers.length; i++) pass(i, both);
  // Zuletzt von unten nach oben, damit Eltern mittig über ihren Kindern stehen und nicht über dem
  // ersten Kind, das zu ihnen hingerückt ist.
  for (let i = layers.length - 2; i >= 0; i--) pass(i, down);
  const min = Math.min(...[...x].map(([v, xv]) => xv - width(v) / 2));
  for (const [v, xv] of x) x.set(v, xv - min);
  return x;
}

// Zusammenhangskomponenten getrennt legen; sonst bleibt ein Konzept ohne Kanten an seiner Startstelle
// stehen und reißt eine Lücke. Dann in die Spaltenbreite packen (Skyline, unten links): die größte
// zuerst, jede weitere dorthin, wo sie am weitesten oben Platz hat. Nebeneinander in einer Reihe
// wurden dünn besetzte Kapitel bis zu 1164 px breit und brauchten einen Rollbalken.
export function layout(graph, { seed = 1, maxWidth = MAX_W } = {}) {
  const comp = new Map(graph.nodes.map((n) => [n.id, n.id]));
  const find = (v) => (comp.get(v) === v ? v : find(comp.get(v)));
  for (const [a, b] of graph.edges) comp.set(find(a), find(b));
  const parts = new Map();
  for (const n of graph.nodes) {
    const r = find(n.id);
    if (!parts.has(r)) parts.set(r, { nodes: [], edges: [] });
    parts.get(r).nodes.push(n);
  }
  for (const e of graph.edges) parts.get(find(e[0])).edges.push(e);
  const laid = [...parts.values()].map((p) => layoutComponent(p, seed, maxWidth));
  // Stabil sortiert: bei gleicher Fläche bleibt die Kapitelreihenfolge.
  const order = laid.map((l, k) => k).sort((a, b) => laid[b].width * laid[b].height - laid[a].width * laid[a].height || a - b);
  const placed = [];
  for (const k of order) {
    const l = laid[k];
    const xs = [0, ...placed.map((p) => p.x + p.w + 2 * GAP_X)].filter((x) => x === 0 || x + l.width <= maxWidth);
    let pos = null;
    for (const x of xs) {
      const below = placed.filter((p) => p.x < x + l.width + 2 * GAP_X && x < p.x + p.w + 2 * GAP_X);
      const y = below.length ? Math.max(...below.map((p) => p.y + p.h + GAP_Y)) : 0;
      if (!pos || y < pos.y || (y === pos.y && x < pos.x)) pos = { x, y };
    }
    placed.push({ ...pos, w: l.width, h: l.height, l });
  }
  const out = { boxes: [], paths: [], edges: [], width: 0, height: 0, crossings: 0 };
  for (const { x: dx, y: dy, l } of placed) {
    out.boxes.push(...l.boxes.map((b) => ({ ...b, x: b.x + dx, y: b.y + dy })));
    out.paths.push(...l.paths.map((pts) => pts.map((q) => ({ ...q, x: q.x + dx, y: q.y + dy }))));
    out.edges.push(...l.edges);
    out.width = Math.max(out.width, dx + l.width);
    out.height = Math.max(out.height, dy + l.height);
    out.crossings += l.crossings;
  }
  return out;
}

function layoutComponent(graph, seed, maxWidth) {
  const ids = graph.nodes.map((n) => n.id);
  let best = null;
  for (let variant = 0; variant < 4; variant++) {
    const layer = layering(ids, graph.edges, variant);
    const l = layoutWith(graph, layer, seed);
    if (!best || l.crossings < best.crossings || (l.crossings === best.crossings && l.width < best.width)) best = { ...l, layer };
  }
  // Bleibt eine Kreuzung, einzelne Knoten eine Schicht verschieben. Zwei Konzepte, die beide an
  // denselben zwei anderen hängen, kreuzen sich in zwei Nachbarschichten immer; rückt eines der
  // unteren tiefer, läuft eine Kante außen herum.
  const preds = new Map(ids.map((id) => [id, []]));
  const succs = new Map(ids.map((id) => [id, []]));
  for (const [a, b] of graph.edges) { preds.get(b).push(a); succs.get(a).push(b); }
  for (let round = 0; round < 4 && best.crossings; round++) {
    let moved = false;
    for (const v of ids) {
      const layer = best.layer;
      const lo = Math.max(-1, ...preds.get(v).map((p) => layer.get(p))) + 1;
      const hi = Math.min(Math.max(...layer.values()) + 1, ...succs.get(v).map((w) => layer.get(w) - 1));
      for (const L of [layer.get(v) + 1, layer.get(v) - 1]) {
        if (L < lo || L > hi) continue;
        const trial = new Map(layer).set(v, L);
        const min = Math.min(...trial.values());
        for (const [k, x] of trial) trial.set(k, x - min);
        const l = layoutWith(graph, trial, seed);
        if (l.crossings < best.crossings) { best = { ...l, layer: trial }; moved = true; break; }
      }
      if (!best.crossings) break;
    }
    if (!moved) break;
  }
  // Zu breit: eine Schicht in zwei teilen. Eine Teilmenge rückt in eine neue Schicht direkt darunter,
  // alles Tiefere eine Schicht tiefer; das geht immer, weil Knoten einer Schicht keine Kanten
  // untereinander haben. Typisch ist ein Konzept mit fünf Kindern, die dann versetzt in zwei Reihen
  // stehen. Gewählt wird ohne zusätzliche Kreuzung die Zeichnung mit der kleinsten Fläche, die passt;
  // mit der kleinsten Höhe rückte nur ein Kind nach unten, und für andere Komponenten blieb daneben
  // kein Platz.
  for (let round = 0; round < 4 && best.width > maxWidth; round++) {
    const layer = best.layer;
    const depth = Math.max(...layer.values()) + 1;
    let pick = null;
    for (let L = 0; L < depth; L++) {
      const here = ids.filter((v) => layer.get(v) === L);
      if (here.length < 2 || here.length > 10) continue;
      for (let mask = 1; mask < 2 ** here.length - 1; mask++) {
        const moved = new Set(here.filter((v, k) => mask & (1 << k)));
        if (moved.has(here[0])) continue; // Teilmenge und Rest geben dieselbe Teilung
        const trial = new Map(ids.map((v) => {
          const l = layer.get(v);
          return [v, l > L || moved.has(v) ? l + 1 : l];
        }));
        const l = layoutWith(graph, trial, seed);
        if (l.crossings > best.crossings) continue;
        const key = [l.width > maxWidth ? 1 : 0, l.width * l.height, l.width];
        if (!pick || cmp(key, pick.key) < 0) pick = { key, l: { ...l, layer: trial } };
      }
    }
    if (!pick || pick.l.width >= best.width) break;
    best = pick.l;
  }
  delete best.layer;
  return best;
}

function cmp(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

// sp: Abstände und Neustarts; Knoten mit w haben eine eigene Breite (die Kapitel der Gesamtkarte).
function layoutWith({ nodes, edges }, layer0, seed, sp = {}) {
  const gapX = sp.x ?? GAP_X;
  const gapY = sp.y ?? GAP_Y;
  const info = new Map(nodes.map((n) => [n.id, { ...n }]));
  const layer = new Map(layer0);
  // Hilfsknoten auf Kanten über mehr als eine Schicht.
  const down = new Map(nodes.map((n) => [n.id, []]));
  const up = new Map(nodes.map((n) => [n.id, []]));
  const chains = [];
  let d = 0;
  for (const [a, b] of edges) {
    const chain = [a];
    for (let l = layer.get(a) + 1; l < layer.get(b); l++) {
      const id = `~${d++}`;
      layer.set(id, l);
      down.set(id, []);
      up.set(id, []);
      info.set(id, { id, kind: 'dummy' });
      chain.push(id);
    }
    chain.push(b);
    for (let k = 0; k + 1 < chain.length; k++) { down.get(chain[k]).push(chain[k + 1]); up.get(chain[k + 1]).push(chain[k]); }
    chains.push(chain);
  }
  const depth = Math.max(...layer.values()) + 1;
  const layers = Array.from({ length: depth }, () => []);
  // Startreihenfolge: wie die Knoten kommen, also innere in Kapitelreihenfolge.
  for (const [id] of info) layers[layer.get(id)].push(id);
  const ordered = orderLayers(layers, down, up, seed, sp.restarts);
  const width = (v) => info.get(v).w ?? W[info.get(v).kind];
  const height = (v) => info.get(v).h ?? 0;
  const x = place(ordered.layers, width, down, up, gapX);
  const y = new Map();
  let top = 0;
  const band = new Map();
  for (const l of ordered.layers) {
    const h = Math.max(0, ...l.map(height));
    for (const v of l) { y.set(v, top + (h - height(v)) / 2); band.set(v, h); }
    top += h + gapY;
  }
  const boxes = nodes.map((n) => ({ ...n, x: x.get(n.id) - width(n.id) / 2, y: y.get(n.id), w: width(n.id), h: height(n.id) }));
  // Hilfsknoten reichen über die ganze Schichthöhe, damit die Kante senkrecht an den Karten vorbeiläuft.
  const at = (v) => (info.get(v).kind === 'dummy' ? { x: x.get(v), y: y.get(v) - band.get(v) / 2, h: band.get(v) } : { x: x.get(v), y: y.get(v), h: height(v) });
  const paths = chains.map((chain) => chain.map(at));
  const W_ = Math.max(...boxes.map((b) => b.x + b.w));
  return { boxes, paths, edges, width: Math.ceil(W_), height: Math.ceil(top - gapY), crossings: ordered.crossings, layers: ordered.layers.map((l) => l.filter((v) => !v.startsWith('~')).length) };
}

// Kante als Folge senkrecht ansetzender Bézierstücke: von der Unterkante der Quelle über jeden
// Hilfsknoten (oben hinein, senkrecht hindurch) zur Oberkante des Ziels.
// swap: die Punkte sind in Schichtkoordinaten einer Zeichnung von links nach rechts (x und y getauscht).
export function pathD(pts, { dx = 0, dy = 0, swap = false } = {}) {
  const f = (n) => n.toFixed(1);
  const P = (x, y) => (swap ? `${f(y + dx)} ${f(x + dy)}` : `${f(x + dx)} ${f(y + dy)}`);
  let cur = { x: pts[0].x, y: pts[0].y + pts[0].h };
  let d = `M${P(cur.x, cur.y)}`;
  for (let k = 1; k < pts.length; k++) {
    const q = pts[k];
    const m = (cur.y + q.y) / 2;
    d += ` C${P(cur.x, m)} ${P(q.x, m)} ${P(q.x, q.y)}`;
    cur = { x: q.x, y: q.y };
    if (k < pts.length - 1) { cur.y = q.y + q.h; d += ` L${P(cur.x, cur.y)}`; }
  }
  return d;
}

// card(box) liefert das HTML einer Karte; id macht die Pfeilspitze je Zeichnung eindeutig.
export function svg(lay, { id, card }) {
  const m = 6;
  const w = lay.width + 2 * m;
  const h = lay.height + 2 * m;
  let s = `<svg class="kgraph" xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-m} ${-m} ${w} ${h}">`;
  s += `<defs><marker id="${id}-pfeil" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0.5 L8 4 L0 7.5 Z" class="kg-spitze"/></marker></defs>`;
  const kindOf = new Map(lay.boxes.map((b) => [b.id, b.kind]));
  lay.paths.forEach((pts, k) => {
    const [a, b] = lay.edges[k];
    const aussen = kindOf.get(a) === 'outer' || kindOf.get(b) === 'outer';
    s += `<path class="kg-kante${aussen ? ' aussen' : ''}" d="${pathD(pts)}" marker-end="url(#${id}-pfeil)"/>`;
  });
  for (const b of lay.boxes) {
    s += `<foreignObject x="${b.x.toFixed(1)}" y="${b.y.toFixed(1)}" width="${b.w}" height="${b.h}"><div xmlns="http://www.w3.org/1999/xhtml" class="kg-karte ${b.kind}">${card(b)}</div></foreignObject>`;
  }
  return s + '</svg>';
}

// Gesamtkarte: jedes Kapitel ein Kasten mit seinen Konzepten (gezeichnet wie oben, nur die Kanten
// innerhalb des Kapitels), die Kästen selbst als Graph der Kapitel geschichtet. Zwischen Kapiteln steht
// eine Kante, wenn ein Konzept des einen eins des anderen voraussetzt; gezeichnet wird nur die
// transitive Reduktion (63 statt 146 Kanten), ihre Stärke n zählt die Konzeptkanten dahinter. Der
// Kapitelgraph ist nicht planar, hier sind Kreuzungen also erlaubt, nur so wenige wie möglich.
// lr: Kapitel von links nach rechts statt von oben nach unten (breiter als hoch, passt zu Bildschirmen).
export const KARTE = { pad: 14, head: 22, kopfZeichen: 8.6, clusterW: 600, gapX: 70, gapY: 110 };

export function courseMap(concepts, chapters, { text, title, seed = 1, lr = true, restarts = 200 }) {
  const K = KARTE;
  const clusters = [];
  for (const ch of chapters) {
    const cs = concepts.filter((c) => c.chapter === ch);
    if (!cs.length) continue;
    const ids = new Set(cs.map((c) => c.id));
    const nodes = cs.map((c) => ({ id: c.id, kind: 'inner', concept: c, h: PAD_Y.inner + wrap(text(c), CHARS.inner) * LINE }));
    const edges = [];
    for (const c of cs) for (const r of c.requires) if (ids.has(r)) edges.push([r, c.id]);
    const lay = layout({ nodes, edges }, { seed, maxWidth: K.clusterW });
    const w = Math.max(lay.width, 2 * W.inner + GAP_X) + 2 * K.pad;
    const kopf = wrap(`${clusters.length + 1}. ${title(ch)}`, Math.floor((w - 2 * K.pad) / K.kopfZeichen)) * K.head;
    clusters.push({ id: ch, nr: clusters.length + 1, lay, w, h: lay.height + kopf + 3 * K.pad, kopf, inner: lay.crossings });
  }
  const chapOf = new Map(concepts.map((c) => [c.id, c.chapter]));
  const count = new Map();
  for (const c of concepts) for (const r of c.requires) {
    const a = chapOf.get(r);
    if (a !== c.chapter) count.set(`${a}>${c.chapter}`, (count.get(`${a}>${c.chapter}`) ?? 0) + 1);
  }
  const all = [...count.keys()].map((k) => k.split('>'));
  const succ = new Map(clusters.map((c) => [c.id, new Set()]));
  for (const [a, b] of all) succ.get(a).add(b);
  // Erreichbar über mindestens zwei Schritte? Dann ist die direkte Kante überflüssig.
  const reach = new Map();
  const reachable = (v, seen = new Set()) => {
    if (reach.has(v)) return reach.get(v);
    if (seen.has(v)) throw new Error(`Kapitelgraph hat einen Kreis über ${v}`);
    seen.add(v);
    const r = new Set();
    for (const w of succ.get(v)) { r.add(w); for (const x of reachable(w, seen)) r.add(x); }
    seen.delete(v);
    reach.set(v, r);
    return r;
  };
  const reduced = all.filter(([a, b]) => ![...succ.get(a)].some((m) => m !== b && reachable(m).has(b)));
  const nodes = clusters.map((c) => ({ id: c.id, kind: 'kapitel', w: lr ? c.h : c.w, h: lr ? c.w : c.h }));
  const ids = nodes.map((n) => n.id);
  let best = null;
  for (let variant = 0; variant < 4; variant++) {
    const l = layoutWith({ nodes, edges: reduced }, layering(ids, reduced, variant), seed, { x: K.gapX, y: K.gapY, restarts });
    if (!best || l.crossings < best.crossings || (l.crossings === best.crossings && l.width * l.height < best.width * best.height)) best = l;
  }
  const byId = new Map(best.boxes.map((b) => [b.id, b]));
  for (const c of clusters) {
    const b = byId.get(c.id);
    [c.x, c.y] = lr ? [b.y, b.x] : [b.x, b.y];
  }
  const links = best.edges.map(([a, b], k) => ({ from: a, to: b, n: count.get(`${a}>${b}`), d: pathD(best.paths[k], { swap: lr }) }));
  return {
    clusters, links, lr,
    width: lr ? best.height : best.width, height: lr ? best.width : best.height,
    crossings: best.crossings, edges: { all: all.length, reduced: reduced.length },
  };
}
