// Easter Eggs: je Kontinent ein Wunder, das aus dem Meer auftaucht, wenn der Kontinent ganz gelernt ist, und eine
// Schatzinsel, wenn alle Kontinente gelernt sind. Reine Deko, nirgends erwähnt, nicht anklickbar.
import { Sym, f1, COR, TEA, PUR } from './lib.mjs';

const rad = (d) => d * Math.PI / 180;

// Felssockel im Wasser mit Schaumkranz und Wellenringen
function wasser(s, cx, cy, rx, ry) {
  s.ellipse(cx, cy + 4, rx * 1.25, ry * 1.3, '#D7EEF5', '#A9CBD8', 1.5);
  s.ellipse(cx, cy, rx, ry, '#F4FAFC', '#BFDDEA', 1.5);
  const pts = Array.from({ length: 36 }, (_, i) => i * Math.PI / 18)
    .map((t) => [cx + rx * 0.92 * Math.cos(t) * (1 + 0.08 * Math.sin(5 * t)), cy - 4 + ry * 0.75 * Math.sin(t) * (1 + 0.08 * Math.sin(3 * t))]);
  s.poly(pts, '#8E877C', '#4E4943', 2);
  s.poly([...pts.slice(18), ...pts.slice(0, 1)].map(([x, y]) => [x, y - 6]), '#A59E92', 'none', 0);
  for (const k of [1.45, 1.7]) {
    s.path(`M${f1(cx - rx * k)},${f1(cy + 8)} q8,-5 16,0 t16,0 M${f1(cx + rx * k - 32)},${f1(cy + 10)} q8,-5 16,0 t16,0`, 'none', '#FFFFFF', 2);
  }
}

// --- Mathe: Unendlichkeitsschleife aus Stein, korallenfarben gemasert ---
function mathe() {
  const s = new Sym('wunder-mathe', 300, 300), cx = 150, cy = 250;
  wasser(s, cx, cy, 95, 28);
  const pts = [];
  for (let i = 0; i < 121; i++) {
    const t = i / 120 * 2 * Math.PI, d = 1 + Math.sin(t) ** 2;
    pts.push([cx + 115 * Math.cos(t) / d, cy - 115 - 95 * Math.sin(t) * Math.cos(t) / d]);
  }
  const d = 'M' + pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' L') + ' Z';
  s.path(d, 'none', '#5E3A2C', 30, 'f');
  s.path(d, 'none', COR[0][2], 24, 'f');
  s.path(d, 'none', COR[0][1], 14, 'f');
  s.path(d, 'none', COR[0][0], 4, 'f', ' stroke-dasharray="10 14"');
  for (const x of [cx - 18, cx + 18]) {   // Pfeiler im Sockel
    const y = cy - 115 + (x < cx ? 12 : -12);
    s.path(`M${x},${y} L${x},${cy - 6}`, 'none', '#5E3A2C', 12);
    s.path(`M${x},${y} L${x},${cy - 6}`, 'none', COR[0][2], 7);
  }
  return s;
}

// --- Data Science: Histogramm-Riff mit Glockenkurve darüber ---
function ds() {
  const s = new Sym('wunder-ds', 300, 300);
  s.OY = 300 - 128;
  wasser(s, 150, 250, 110, 32);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const x0 = 0.45 + i * 0.44, z = 105 * Math.exp(-((i - (n - 1) / 2) ** 2) / 5.0) + 10;
    const shade = i % 2 ? TEA[0] : ['#BFE8D8', '#8FD0B8', '#5FAE93'];
    s.box(x0, 1.7, x0 + 0.34, 2.3, 26, z, shade, TEA[1], 1.6);
  }
  const curve = [];
  for (let k = 0; k < 61; k++) {
    const u = -0.6 + k / 60 * (n - 1 + 1.2), x = 0.45 + u * 0.44 + 0.17;
    const z = 105 * Math.exp(-((u - (n - 1) / 2) ** 2) / 5.0) + 10 + 26 + 14;
    curve.push(s.P(x, 2.0, z));
  }
  s.line(curve, '#1F4E3F', 7, 'f');
  s.line(curve, '#F2C14E', 3.5, 'f');
  return s;
}

// --- EiDL: schwebende Neuronen-Skulptur (3-4-2) über einem Felsen ---
function eidl() {
  const s = new Sym('wunder-eidl', 320, 300), cx = 150, cy = 270;
  wasser(s, cx, cy, 95, 28);
  s.path(`M${cx - 10},${cy - 8} L${cx - 6},${cy - 70} L${cx + 6},${cy - 70} L${cx + 10},${cy - 8} Z`, '#6E61C0', '#3C3380', 2);
  const layers = [[-85, [-110, -170, -230]], [0, [-95, -145, -195, -245]], [85, [-140, -200]]];
  const nodes = layers.map(([dx, ys]) => ys.map((y) => [cx + dx, cy + y]));
  for (let j = 0; j + 1 < nodes.length; j++) {
    for (const p of nodes[j]) for (const q of nodes[j + 1]) {
      s.line([p, q], '#3C3380', 3.2, 'f');
      s.line([p, q], '#C7BEF5', 1.4, 'f');
    }
  }
  nodes.forEach((layer, i) => {
    for (const [x, y] of layer) {
      s.circle(x, y + 3, 15, '#3C3380', 'none', 0);
      s.ball(x, y, 14, [PUR[0][1], '#F2C14E', PUR[0][2]][i], '#3C3380');
    }
  });
  s.line([[cx - 85, cy - 95], [cx, cy - 80], [cx + 85, cy - 125]], '#6E61C0', 4, 'f');
  return s;
}

// --- Schatzinsel mit Palme, Truhe und Banner ---
function schatz() {
  const s = new Sym('wunder-schatz', 330, 360), cx = 180, cy = 280;
  s.ellipse(cx, cy + 6, 170, 46, '#D7EEF5', '#A9CBD8', 1.5);
  s.ellipse(cx, cy, 150, 38, '#F4FAFC', '#BFDDEA', 1.5);
  s.ellipse(cx, cy - 6, 132, 32, '#EDD9A3', '#B39A52', 2);
  s.ellipse(cx, cy - 10, 120, 26, '#F6E7BA', 'none', 0);
  // Palme
  s.path(`M${cx - 70},${cy - 12} C${cx - 78},${cy - 60} ${cx - 60},${cy - 110} ${cx - 40},${cy - 150}`, 'none', '#6E4A22', 10);
  s.path(`M${cx - 70},${cy - 12} C${cx - 78},${cy - 60} ${cx - 60},${cy - 110} ${cx - 40},${cy - 150}`, 'none', '#B5844A', 6);
  const top = [cx - 40, cy - 150];
  for (const [ang, L] of [[-160, 60], [-125, 55], [-60, 58], [-20, 62], [20, 50], [160, 50]]) {
    const a = rad(ang);
    const ex = top[0] + L * Math.cos(a), ey = top[1] + L * Math.sin(a) * 0.8 + 18;
    const mx = top[0] + L * 0.5 * Math.cos(a), my = top[1] + L * 0.5 * Math.sin(a) * 0.8 - 10;
    s.path(`M${f1(top[0])},${f1(top[1])} Q${f1(mx)},${f1(my)} ${f1(ex)},${f1(ey)} Q${f1(mx + 6)},${f1(my + 12)} ${f1(top[0])},${f1(top[1] + 6)} Z`, '#5EA34A', '#2F6B26', 1.6);
  }
  s.circle(top[0] - 4, top[1] + 8, 5, '#7A5230', '#3E2914', 1);
  s.circle(top[0] + 5, top[1] + 9, 5, '#7A5230', '#3E2914', 1);
  // Truhe (offen) mit Gold
  const bx = cx + 30, by = cy - 18;
  s.poly([[bx - 34, by - 30], [bx + 34, by - 30], [bx + 34, by], [bx - 34, by]], '#9A6236', '#3E2914', 2);
  s.poly([[bx - 34, by - 30], [bx + 34, by - 30], [bx + 30, by - 70], [bx - 30, by - 70]], '#B5844A', '#3E2914', 2);
  s.path(`M${bx - 34},${by - 18} L${bx + 34},${by - 18}`, 'none', '#F2C14E', 3);
  for (let i = 0; i < 14; i++) s.ellipse(bx - 28 + (i * 37 % 56), by - 30 - (i * 13 % 14), 6, 3.5, '#F2C14E', '#B8862B', 1.2);
  s.circle(bx, by - 46, 6, '#E0533F', '#8E2420', 1.2);
  for (const [x, y] of [[bx - 50, by - 4], [bx + 46, by - 2], [bx + 52, by - 10]]) s.ellipse(x, y, 6, 3.5, '#F2C14E', '#B8862B', 1.2);
  // Banner auf zwei Pfosten
  const y0 = cy - 205;
  for (const x of [cx - 120, cx + 120]) s.path(`M${x},${y0 + 10} L${x},${cy - 8}`, 'none', '#6E4A22', 5);
  s.path(`M${cx - 125},${y0} Q${cx},${y0 + 22} ${cx + 125},${y0} L${cx + 125},${y0 + 34} Q${cx},${y0 + 56} ${cx - 125},${y0 + 34} Z`, '#FBF6E8', '#B8862B', 2.5);
  s._add(`<text x="${cx}" y="${y0 + 34}" font-family="Inter, sans-serif" font-size="19" font-weight="700" text-anchor="middle" fill="#8F4A33">Herzlichen Glückwunsch</text>`, 'f');
  for (const x of [cx - 140, cx + 140, cx - 100, cx + 104]) {   // Konfetti
    s.circle(x, y0 - 14 + (x % 7), 3, ['#E0533F', '#F2C14E', '#5B8FB8', '#6DBA5A'][Math.trunc(x) % 4], 'none', 0);
  }
  return s;
}

export function symbole() {
  return [mathe(), ds(), eidl(), schatz()].map((s) => ({ name: s.name, svg: s.svg() }));
}
