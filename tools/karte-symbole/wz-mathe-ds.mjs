// Wahrzeichen der Kontinente Mathe-Grundlagen und Data Science.
// Portiert aus entwuerfe/karte-proto/vektor/motive_mathe_ds.py (Galtonbrett aus proben.py).
import {
  Sym, f1, STONE, COR, TEA, WOOD, DARKWOOD, ROOF_COR, ROOF_TEA, GLASS, LIGHT, RED, YEL, GREEN, INKD,
} from './lib.mjs';

const rad = (d) => d * Math.PI / 180;
const range = (a, b, st = 1) => { const r = []; for (let i = a; i < b; i += st) r.push(i); return r; };

function bibliothek() {
  const s = new Sym('bibliothek', 290); s.plinth();
  s.box(0.35, 0.35, 2.65, 2.65, 8, 8, ...STONE);
  s.box(0.6, 0.5, 2.4, 2.1, 16, 50, ...COR);
  s.quadL(1.3, 1.7, 2.1, 16, 44, '#8F4A33', '#6B2E1C');
  for (const x of [0.65, 1.05, 1.95, 2.35]) s.cyl(x, 2.4, 0.07, 16, 50, ['#FFFFFF', '#F1EEE6', '#D3CAB7'], '#6E6656', 1.5);
  s.box(0.45, 0.45, 2.55, 2.55, 66, 7, ...STONE);
  s.gable_x(0.45, 0.45, 2.55, 2.55, 73, 20, ...STONE);
  const [cx, cy] = s.P(1.5, 1.5, 96);
  s.path(`M${cx - 14},${cy + 2} A16,16 0 0 0 ${cx + 14},${cy - 10}`, 'none', '#8A6536', 3, 'k');
  s.line([[cx, cy + 8], [cx, cy + 2]], '#8A6536', 3);
  s.ellipse(cx, cy + 9, 9, 3, '#B5844A', '#6E4A22', 1.5);
  s.circle(cx, cy - 14, 15, '#6FA8D6', '#2F5B80', 2);
  s.path(`M${cx - 10},${cy - 22} q6,-4 10,2 q2,6 -6,8 q-6,0 -4,-10 Z`, '#7CC062', '#3E7A2E', 1.2);
  s.path(`M${cx + 3},${cy - 8} q8,-3 9,4 q-4,6 -9,2 Z`, '#7CC062', '#3E7A2E', 1.2);
  return s;
}

function matrixturm() {
  const s = new Sym('matrixturm', 300); s.plinth();
  s.box(0.85, 0.85, 2.15, 2.15, 8, 140, ...COR);
  s.box(0.8, 0.8, 2.2, 2.2, 148, 6, ...ROOF_COR);
  s.line([s.P(1.5, 1.5, 154), s.P(1.5, 1.5, 176)], '#6B2E1C', 2.5);
  s.ball(...s.P(1.5, 1.5, 178), 4, RED, '#8C2A1E');
  // 3x3-Gitter mit eckigen Klammern auf der linken Wand
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const x0 = 1.05 + i * 0.32, z0 = 56 + j * 26;
      s.quadL(x0, x0 + 0.22, 2.15, z0, z0 + 16, (i + j) % 2 === 0 ? LIGHT : '#FBE3DA', '#8F4A33');
    }
  }
  for (const [side, x] of [[0, 0.95], [1, 2.05]]) {
    const d = side === 0 ? 0.08 : -0.08;
    s.line([s.P(x + d, 2.15, 48), s.P(x, 2.15, 48), s.P(x, 2.15, 136), s.P(x + d, 2.15, 136)], '#6B2E1C', 3);
  }
  s.windowsR(0.95, 2.05, 2.15, 60, 76, 2, '#F6D3C4', '#8F4A33');
  s.windowsR(0.95, 2.05, 2.15, 100, 116, 2, '#F6D3C4', '#8F4A33');
  s.quadL(1.35, 1.65, 2.15, 8, 34, '#8F4A33', '#6B2E1C');
  return s;
}

function tafelhuette() {
  const s = new Sym('tafelhuette', 270); s.plinth();
  s.box(1.1, 0.4, 2.6, 1.9, 8, 40, ...WOOD);
  s.gable_y(1.1, 0.4, 2.6, 1.9, 48, 30, ...ROOF_COR);
  s.quadL(1.6, 2.0, 1.9, 8, 34, '#6E4A22', '#3E2914');
  s.windowsR(0.55, 1.75, 2.6, 22, 38, 2, LIGHT, '#6E4A22');
  // Tafel auf Staffelei vorn links
  for (const x of [0.35, 1.0]) s.line([s.P(x, 2.6, 8), s.P(x, 2.6, 58)], '#6E4A22', 3);
  s.quadL(0.3, 1.05, 2.6, 22, 58, '#2F5B46', '#1F3A2E', 2);
  const pts = range(0, 13).map((i) => i / 12).map((t) => s.P(0.4 + t * 0.55, 2.6, 52 - 26 * (1 - ((t - 0.5) * 2) ** 2)));
  s.line(pts, '#F4F1E6', 2);
  s.line([s.P(0.4, 2.6, 26), s.P(0.98, 2.6, 26)], '#CFE3D8', 1.2);
  s.line([s.P(0.68, 2.6, 26), s.P(0.68, 2.6, 56)], '#CFE3D8', 1.2);
  return s;
}

function schlangenhaus() {
  const s = new Sym('schlangenhaus', 270); s.plinth();
  s.box(0.7, 0.6, 2.3, 2.2, 8, 40, ['#EEF8FB', GLASS, '#B9DCE8'], '#3F7F96');
  for (const x of [1.1, 1.5, 1.9]) s.line([s.P(x, 2.2, 8), s.P(x, 2.2, 48)], '#3F7F96', 1.5);
  for (const y of [1.0, 1.4, 1.8]) s.line([s.P(2.3, y, 8), s.P(2.3, y, 48)], '#3F7F96', 1.5);
  s.gable_x(0.7, 0.6, 2.3, 2.2, 48, 26, ['#EEF8FB', '#CBE6EF', '#A9D0DE'], '#3F7F96');
  const a = s.P(0.4, 2.7, 8), b = s.P(1.3, 2.4, 40), c = s.P(2.3, 1.4, 62), d = s.P(1.6, 1.2, 82);
  const path = `M${f1(a[0])},${f1(a[1])} C${f1(a[0] + 30)},${f1(a[1] + 10)} ${f1(b[0] - 40)},${f1(b[1] + 30)} ${f1(b[0])},${f1(b[1])} S${f1(c[0] - 10)},${f1(c[1] + 30)} ${f1(c[0])},${f1(c[1])} S${f1(d[0] + 30)},${f1(d[1] + 10)} ${f1(d[0])},${f1(d[1])}`;
  s.path(path, 'none', '#2F6E3A', 12, 'k'); s.path(path, 'none', GREEN, 8, 'k');
  s.path(path, 'none', '#A8DC8E', 2, 'k', ' stroke-dasharray="3 7"');
  s.ellipse(d[0] - 6, d[1] - 2, 11, 8, GREEN, '#2F6E3A', 2, 'k');
  s.circle(d[0] - 10, d[1] - 5, 2.6, '#FFFFFF', '#2F6E3A', 1, 'k'); s.circle(d[0] - 10.5, d[1] - 5, 1.1, INKD, 'none', 0, 'k');
  s.path(`M${d[0] - 14},${d[1] + 3} q4,3 8,0`, 'none', '#2F6E3A', 1.5, 'k');
  return s;
}

function kistenlager() {
  const s = new Sym('kistenlager', 260); s.plinth();
  for (const [x, y] of [[0.45, 0.45], [2.55, 0.45], [0.45, 2.55], [2.55, 2.55]].slice(0, 2)) {
    s.box(x - 0.08, y - 0.08, x + 0.08, y + 0.08, 8, 64, ...DARKWOOD);
  }
  const crates = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      for (let l = 0; l < ((i + j) % 2 === 0 ? 2 : 1); l++) crates.push([0.65 + i * 0.6, 0.65 + j * 0.6, 8 + l * 28]);
    }
  }
  crates.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]) || p[2] - q[2]);
  for (const [x, y, z] of crates) {
    s.box(x, y, x + 0.48, y + 0.48, z, 28, ...WOOD, 1.5);
    s.quadL(x + 0.1, x + 0.38, y + 0.48, z + 8, z + 20, '#6FBFA3', '#2F6E5A', 1);
  }
  for (const [x, y] of [[0.45, 2.55], [2.55, 2.55]]) s.box(x - 0.08, y - 0.08, x + 0.08, y + 0.08, 8, 64, ...DARKWOOD);
  s.box(0.3, 0.3, 2.7, 2.7, 72, 6, ...ROOF_TEA);
  return s;
}

function wuerfelturm() {
  const s = new Sym('wuerfelturm', 290); s.plinth();
  const DICE = [['#FFFFFF', '#EDEBE4', '#CFCABC'], '#5B6170'];

  const pips = (x0, y0, e, z0, nL, nR, nT) => {
    const layout = {
      1: [[0.5, 0.5]], 2: [[0.25, 0.25], [0.75, 0.75]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
      4: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]], 5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
      6: [[0.25, 0.2], [0.75, 0.2], [0.25, 0.5], [0.75, 0.5], [0.25, 0.8], [0.75, 0.8]],
    };
    const H = e * 36;
    for (const [u, v] of layout[nL]) s.ellipse(...s.P(x0 + u * e, y0 + e, z0 + v * H), 3.2, 3.6, '#2F6E5A', 'none', 0, 'k');
    for (const [u, v] of layout[nR]) s.ellipse(...s.P(x0 + e, y0 + u * e, z0 + v * H), 3.2, 3.6, '#2F6E5A', 'none', 0, 'k');
    for (const [u, v] of layout[nT]) s.ellipse(...s.P(x0 + u * e, y0 + v * e, z0 + H), 3.6, 2.2, '#2F6E5A', 'none', 0, 'k');
  };

  for (const [x0, y0, e, z0, n] of [[0.4, 1.3, 1.2, 8, [5, 3, 1]], [1.6, 0.5, 1.0, 8, [2, 6, 4]], [1.0, 0.9, 1.0, 51, [6, 4, 5]]]) {
    s.box(x0, y0, x0 + e, y0 + e, z0, e * 36, ...DICE);
    pips(x0, y0, e, z0, ...n);
  }
  return s;
}

function waage() {
  const s = new Sym('waage', 270); s.plinth();
  s.cyl(1.5, 1.5, 0.45, 8, 12, STONE[0], STONE[1]);
  s.cyl(1.5, 1.5, 0.08, 20, 96, ['#D9C27A', '#C9A94E', '#9E8030'], '#6B5520', 1.5);
  const top = s.P(1.5, 1.5, 116);
  s.poly([[top[0], top[1] - 10], [top[0] - 6, top[1]], [top[0] + 6, top[1]]], '#C9A94E', '#6B5520', 1.5);
  const L = [top[0] - 70, top[1] + 4], R = [top[0] + 70, top[1] + 4];
  s.line([L, R], '#6B5520', 5); s.line([L, R], '#E3C46A', 2);
  for (const [[x, y], load] of [[L, 2], [R, 2]]) {
    s.line([[x, y], [x - 14, y + 44]], '#6B5520', 1.2); s.line([[x, y], [x + 14, y + 44]], '#6B5520', 1.2);
    s.ellipse(x, y + 46, 20, 6, '#E3C46A', '#6B5520', 2);
    for (let i = 0; i < load; i++) {
      s.poly([[x - 8 + i * 9, y + 44], [x - 8 + i * 9, y + 34], [x - 1 + i * 9, y + 34], [x - 1 + i * 9, y + 44]], '#6FBFA3', '#2F6E5A', 1.2);
    }
  }
  return s;
}

function balkenzeile() {
  const s = new Sym('balkenzeile', 280); s.plinth();
  const hs = [28, 70, 104, 84, 52, 26];
  hs.forEach((h, i) => {
    const x0 = 0.3 + i * 0.4;
    const cols = i % 2 === 0 ? TEA : [['#E6F6F0', '#BCE6D5', '#86CDB3'], '#2F6E5A'];
    s.box(x0, 1.2, x0 + 0.36, 2.2, 8, h, ...cols, 1.6);
    for (const z of range(18, h - 6, 18)) s.quadL(x0 + 0.1, x0 + 0.26, 2.2, z, z + 9, LIGHT, '#2F6E5A', 1);
  });
  return s;
}

function kurvenpavillon() {
  const s = new Sym('kurvenpavillon', 260); s.plinth();
  s.box(0.4, 0.6, 2.6, 2.4, 8, 6, ...STONE);
  for (const [x, y] of [[0.55, 0.75], [2.45, 0.75]]) s.cyl(x, y, 0.05, 14, 50, ['#FFFFFF', '#EDEBE4', '#CFCABC'], '#5B6170', 1.2);
  const bell = (t) => Math.exp(-(((t - 0.5) / 0.17) ** 2) / 2);
  const xs = range(0, 25).map((i) => 0.4 + 2.2 * i / 24);
  const front = xs.map((x) => s.P(x, 2.45, 62 + 46 * bell((x - 0.4) / 2.2)));
  const back = xs.map((x) => s.P(x, 0.55, 62 + 46 * bell((x - 0.4) / 2.2)));
  const rev = (a) => a.slice().reverse();
  s.poly([...back, ...rev(front)], '#A3DCC5', '#2F6E5A', 2);
  s.poly([...front, ...rev(front).map((p) => [p[0], p[1] + 8])], '#6FBFA3', '#2F6E5A', 1.8);
  const bl = back.at(-1), fl = front.at(-1);
  s.poly([bl, fl, [fl[0], fl[1] + 8], [bl[0], bl[1] + 8]], '#4FA68A', '#2F6E5A', 1.5);
  for (const [x, y] of [[0.55, 2.25], [2.45, 2.25]]) s.cyl(x, y, 0.05, 14, 50, ['#FFFFFF', '#EDEBE4', '#CFCABC'], '#5B6170', 1.2);
  return s;
}

function zielscheibe() {
  const s = new Sym('zielscheibe', 270); s.plinth();
  const c = s.P(1.5, 1.7, 80);
  s.line([s.P(1.1, 1.9, 8), [c[0] - 10, c[1]]], '#6E4A22', 4);
  s.line([s.P(1.9, 1.9, 8), [c[0] + 10, c[1]]], '#6E4A22', 4);
  s.line([s.P(1.5, 1.2, 8), [c[0], c[1] - 10]], '#6E4A22', 4);
  for (const [r, col] of [[54, '#FFFFFF'], [44, RED], [33, '#FFFFFF'], [22, RED], [11, YEL]]) s.ellipse(c[0], c[1], r * 0.92, r, col, '#8C2A1E', 1.5);
  for (const [dx, dy, ang] of [[4, -6, -30], [-7, 3, -25], [9, 8, -35]]) {
    const x = c[0] + dx, y = c[1] + dy;
    const ex = x + 34 * Math.cos(rad(ang)), ey = y + 34 * Math.sin(rad(ang));
    s.line([[x, y], [ex, ey]], '#5A4632', 2.2);
    s.poly([[ex, ey], [ex + 8, ey - 6], [ex + 10, ey + 2]], '#6FBFA3', '#2F6E5A', 1);
  }
  return s;
}

function windsaecke() {
  const s = new Sym('windsaecke', 280); s.plinth();
  s.box(1.4, 1.2, 2.5, 2.3, 8, 34, ...TEA);
  s.gable_y(1.4, 1.2, 2.5, 2.3, 42, 20, ...ROOF_TEA);
  s.quadL(1.8, 2.1, 2.3, 8, 30, '#2F6E5A', '#1F4E3F');
  s.line([s.P(0.8, 1.6, 8), s.P(0.8, 1.6, 150)], '#5B6170', 3);
  const top = s.P(0.8, 1.6, 150);
  s.line([[top[0] - 12, top[1]], [top[0] + 12, top[1]]], '#5B6170', 2);
  for (const dx of [-12, 12]) s.circle(top[0] + dx, top[1] - 3, 3.5, '#D5D8DE', '#5B6170', 1);

  const sock = (y, ang) => {
    const [x0, y0] = s.P(0.8, 1.6, y);
    const a = rad(ang);
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const L = 58, w0 = 11, w1 = 5;
    for (let k = 0; k < 4; k++) {
      const t0 = k / 4, t1 = (k + 1) / 4;
      const wa = w0 + (w1 - w0) * t0, wb = w0 + (w1 - w0) * t1;
      const p = [[x0 + ux * L * t0 + nx * wa, y0 + uy * L * t0 + ny * wa], [x0 + ux * L * t1 + nx * wb, y0 + uy * L * t1 + ny * wb],
        [x0 + ux * L * t1 - nx * wb, y0 + uy * L * t1 - ny * wb], [x0 + ux * L * t0 - nx * wa, y0 + uy * L * t0 - ny * wa]];
      s.poly(p, k % 2 === 0 ? RED : '#FFFFFF', '#8C2A1E', 1.2);
    }
  };
  sock(126, 8); sock(92, 22);
  return s;
}

function seilbahn() {
  const s = new Sym('seilbahn', 280); s.plinth();
  const P = (gx, gy, z) => s.P(gx, gy, z);
  s.box(0.35, 1.9, 0.95, 2.5, 8, 24, ...TEA); s.gable_x(0.35, 1.9, 0.95, 2.5, 32, 14, ...ROOF_TEA);
  s.box(2.05, 0.35, 2.65, 0.95, 8, 92, ...TEA); s.gable_x(2.05, 0.35, 2.65, 0.95, 100, 16, ...ROOF_TEA);
  s.windowsL(2.05, 2.65, 0.95, 60, 76, 2, LIGHT, '#2F6E5A');
  const a = P(0.95, 2.2, 40), b = P(2.05, 0.65, 104);
  const nx = 1.55 / 1.9, ny = 1.1 / 1.9;
  for (const [t, side, dz] of [[0.12, 1, 8], [0.25, -1, -9], [0.36, 1, 12], [0.5, -1, -11], [0.6, 1, 9], [0.72, -1, -8], [0.85, 1, 7]]) {
    const gx = 0.95 + 1.1 * t + side * nx * 0.32, gy = 2.2 - 1.55 * t + side * ny * 0.32, zc = 40 + 64 * t + dz;
    s.line([P(gx, gy, 8), P(gx, gy, zc)], '#8E94A0', 1.4);
    const q = P(gx, gy, zc); s.circle(q[0], q[1] - 3, 4.2, YEL, '#8C6A10', 1.2, 'k');
  }
  s.line([a, b], '#3A3F4A', 2.2); s.line([[a[0], a[1] + 5], [b[0], b[1] + 5]], '#3A3F4A', 1.2);
  const t = 0.45, gx = a[0] + (b[0] - a[0]) * t, gyy = a[1] + (b[1] - a[1]) * t;
  s.line([[gx, gyy], [gx, gyy + 12]], '#3A3F4A', 1.5);
  s.poly([[gx - 12, gyy + 12], [gx + 12, gyy + 12], [gx + 10, gyy + 32], [gx - 10, gyy + 32]], RED, '#8C2A1E', 1.5);
  s.poly([[gx - 8, gyy + 16], [gx + 8, gyy + 16], [gx + 7, gyy + 23], [gx - 7, gyy + 23]], GLASS, '#8C2A1E', 1);
  return s;
}

function schattenwand() {
  const s = new Sym('schattenwand', 280); s.plinth();
  s.box(0.35, 0.3, 2.65, 0.55, 8, 112, ...STONE);
  s.quadL(0.95, 1.95, 0.55, 40, 92, '#8A8170', '#5A5244', 1.5);
  s.line([s.P(0.95, 0.55, 92), s.P(1.95, 0.55, 92), s.P(1.95, 0.55, 40)], '#3A342C', 1.2, 'k', ' stroke-dasharray="4 3"');
  s.cyl(1.4, 1.5, 0.28, 8, 30, ...STONE);
  s.box(1.2, 1.3, 1.6, 1.7, 38, 22, ...TEA);
  s.line([s.P(1.0, 2.7, 8), s.P(1.0, 2.7, 72)], '#5B6170', 3);
  const lamp = s.P(1.0, 2.7, 76);
  s.poly([[lamp[0] - 8, lamp[1] + 4], [lamp[0] + 8, lamp[1] + 4], [lamp[0] + 5, lamp[1] - 8], [lamp[0] - 5, lamp[1] - 8]], '#3A3F4A', '#1E2228', 1.2);
  s.circle(lamp[0], lamp[1] - 2, 5, YEL, '#8C6A10', 1.2);
  for (const tgt of [s.P(0.95, 0.55, 92), s.P(1.95, 0.55, 92), s.P(0.95, 0.55, 40), s.P(1.95, 0.55, 40)]) {
    s.line([lamp, tgt], '#E6B020', 1.4, 'k', ' stroke-dasharray="5 4"');
  }
  return s;
}

function windmuehle() {
  const s = new Sym('windmuehle', 300); s.plinth();
  s.cyl(1.5, 1.5, 0.62, 8, 86, ...TEA);
  s.cone(1.5, 1.5, 0.66, 94, 34, ...ROOF_TEA);
  s.quadL(1.35, 1.65, 1.5 + 0.6, 8, 32, '#2F6E5A', '#1F4E3F');
  const hub = s.P(1.75, 2.15, 100);
  for (let k = 0; k < 4; k++) {
    const a = rad(35 + 90 * k);
    const ux = Math.cos(a), uy = Math.sin(a) * 0.9, nx = -uy, ny = ux;
    const L = 76;
    const p = [[hub[0] + ux * 12 + nx * 2, hub[1] + uy * 12 + ny * 2], [hub[0] + ux * L + nx * 2, hub[1] + uy * L + ny * 2],
      [hub[0] + ux * L + nx * 15, hub[1] + uy * L + ny * 15], [hub[0] + ux * 18 + nx * 15, hub[1] + uy * 18 + ny * 15]];
    s.poly(p, k % 2 === 0 ? '#FFFFFF' : '#6FBFA3', '#2F6E5A', 1.6);
    s.line([hub, [hub[0] + ux * L, hub[1] + uy * L]], '#6E4A22', 2.5);
  }
  s.circle(hub[0], hub[1], 6, '#B5844A', '#6E4A22', 1.5);
  return s;
}

// Galtonbrett: Normalverteilung (aus proben.py)
function galtonbrett() {
  const gb = new Sym('galtonbrett', 262); gb.plinth();
  gb.box(0.55, 1.2, 0.8, 1.7, 8, 10, ...WOOD); gb.box(2.2, 1.2, 2.45, 1.7, 8, 10, ...WOOD); // Füße
  gb.box(0.5, 1.3, 2.5, 1.6, 18, 136, ...WOOD);
  gb.quadL(0.6, 2.4, 1.6, 24, 148, '#FBF2DF', '#B5844A', 1.5);
  gb.poly([gb.P(1.2, 1.6, 146), gb.P(1.8, 1.6, 146), gb.P(1.56, 1.6, 132), gb.P(1.44, 1.6, 132)], '#9184D8', '#4B4190', 1.5);
  for (let r = 0; r < 7; r++) {
    for (let j = 0; j <= r; j++) { const x = 1.5 + (j - r / 2) * 0.2, [X, Y] = gb.P(x, 1.6, 124 - r * 10); gb.circle(X, Y, 2.2, '#8A6536', 'none', 0, 'k'); }
  }
  const counts = [1, 2, 4, 6, 7, 6, 4, 2, 1];
  for (let i = 0; i < 10; i++) {
    const x = 0.6 + i * 0.2, a = gb.P(x, 1.6, 24), b = gb.P(x, 1.6, 62);
    gb.path(`M${f1(a[0])},${f1(a[1])} L${f1(b[0])},${f1(b[1])}`, 'none', '#8A6536', 1.5, 'k');
  }
  const pts = [];
  counts.forEach((c, i) => {
    const x = 0.7 + i * 0.2;
    for (let m = 0; m < c; m++) { const [X, Y] = gb.P(x, 1.6, 28 + m * 5.2); gb.circle(X, Y, 2.6, '#7F72D0', '#3C3380', 1, 'k'); }
    pts.push(gb.P(x, 1.6, 30 + c * 5.2));
  });
  const d = `M${f1(pts[0][0])},${f1(pts[0][1])} ` + pts.slice(1).map(([x, y]) => `L${f1(x)},${f1(y)}`).join(' ');
  gb.path(d, 'none', '#E0533F', 2, 'k', ' stroke-dasharray="4 3"');
  const [X, Y] = gb.P(1.62, 1.6, 104); gb.circle(X, Y, 2.6, '#E0533F', '#8C2A1E', 1, 'k');
  return gb;
}

const ALL = [bibliothek, matrixturm, tafelhuette, schlangenhaus, kistenlager, wuerfelturm, waage, balkenzeile,
  kurvenpavillon, zielscheibe, windsaecke, seilbahn, schattenwand, windmuehle, galtonbrett];

export function symbole() {
  return ALL.map((f) => { const s = f(); return { name: s.name, svg: s.svg() }; });
}
