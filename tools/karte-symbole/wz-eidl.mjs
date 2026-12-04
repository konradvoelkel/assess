// Wahrzeichen des Kontinents EiDL, portiert aus entwuerfe/karte-proto/vektor/motive_eidl.py und proben.py.
import {
  Sym, T, SQ2, f1, fmt, STONE, PUR, TEA, WOOD, DARKWOOD, GREY, WHITE, ROOF_PUR, ROOF_COR, ROOF_TEA,
  GLASS, LIGHT, RED, YEL, BLUE, GREEN,
} from './lib.mjs';

const rad = (deg) => deg * Math.PI / 180;

function buch() {
  const s = new Sym('buch', 240); s.plinth();
  const P = s.P.bind(s);
  s.box(0.3, 0.6, 2.7, 2.4, 8, 8, ['#7E6FD0', '#6457B8', '#4E4399'], '#3C3380');
  const sp0 = P(1.5, 0.6, 18), sp1 = P(1.5, 2.4, 18);
  for (const side of [-1, 1]) {
    const xo = 1.5 + side * 1.15;
    const o0 = P(xo, 0.6, 34), o1 = P(xo, 2.4, 34);
    const m0 = P(1.5 + side * 0.6, 0.6, 40), m1 = P(1.5 + side * 0.6, 2.4, 40);
    const d = `M${f1(sp0[0])},${f1(sp0[1])} Q${f1(m0[0])},${f1(m0[1])} ${f1(o0[0])},${f1(o0[1])} L${f1(o1[0])},${f1(o1[1])} `
      + `Q${f1(m1[0])},${f1(m1[1])} ${f1(sp1[0])},${f1(sp1[1])} Z`;
    s.path(d, side < 0 ? '#FBF6EA' : '#EFE6D2', '#8A7A5A', 2);
    for (const t of [0.22, 0.38, 0.54, 0.7]) {
      const a = P(1.5 + side * (0.12 + t * 0.9), 0.75, 30 + 8 * t), b = P(1.5 + side * (0.12 + t * 0.9), 2.2, 30 + 8 * t);
      s.line([a, b], '#B9AC8E', 1.4);
    }
  }
  s.line([sp0, sp1], '#8A7A5A', 2);
  const r = P(1.5, 2.4, 18);
  s.poly([r, [r[0] + 5, r[1] + 2], [r[0] + 5, r[1] + 22], [r[0] + 1, r[1] + 17], [r[0] - 3, r[1] + 22], [r[0] - 3, r[1] + 2]], RED, '#8C2A1E', 1.2);
  return s;
}

function schmiede() {
  const s = new Sym('schmiede', 270); s.plinth();
  s.box(0.4, 0.4, 2.0, 1.9, 8, 44, ...STONE);
  s.gable_x(0.4, 0.4, 2.0, 1.9, 52, 26, ...ROOF_PUR);
  s.box(0.55, 0.55, 0.85, 0.85, 52, 52, ['#C9BFAE', '#AEA38E', '#8E8470'], '#5A5244');
  for (const [dx, dy, r] of [[0, -10, 7], [6, -22, 9], [14, -36, 11]]) {
    const c = s.P(0.7, 0.7, 104); s.circle(c[0] + dx, c[1] + dy, r, '#E9E6E0', '#8E8A82', 1.2, 'k');
  }
  s.quadL(0.9, 1.5, 1.9, 8, 38, '#3A2A3E', '#2A1E2C');
  s.quadL(0.98, 1.42, 1.9, 8, 20, '#F08A3C', '#B8561E', 1);
  s.box(2.15, 2.15, 2.45, 2.45, 8, 18, ['#7A7F8A', '#5E636D', '#474B53'], '#2E3138');
  const top = s.P(2.3, 2.3, 26);
  s.poly([[top[0] - 22, top[1] - 4], [top[0] + 18, top[1] - 4], [top[0] + 26, top[1] - 10], [top[0] + 8, top[1] - 12], [top[0] - 20, top[1] - 10]], '#6E737D', '#2E3138', 1.5);
  s.line([[top[0] + 6, top[1] - 16], [top[0] + 30, top[1] - 44]], '#6E4A22', 3);
  s.poly([[top[0] + 22, top[1] - 52], [top[0] + 38, top[1] - 44], [top[0] + 33, top[1] - 36], [top[0] + 17, top[1] - 44]], '#7A7F8A', '#2E3138', 1.3);
  for (const [dx, dy] of [[-12, -20], [-4, -28], [10, -26], [-18, -12]]) {
    s.circle(top[0] + dx, top[1] + dy, 1.8, YEL, 'none', 0, 'k');
  }
  return s;
}

function wolkenhaus() {
  const s = new Sym('wolkenhaus', 270); s.plinth();
  s.box(0.6, 0.6, 2.4, 2.4, 8, 56, ...GREY);
  s.quadL(1.3, 1.7, 2.4, 8, 36, '#5B6170', '#3A3F4A');
  for (const z of [18, 30, 42]) s.line([s.P(2.4, 0.8, z), s.P(2.4, 2.2, z)], '#8E94A0', 1.4);
  const vine = [s.P(0.7, 2.4, 10), s.P(0.75, 2.4, 30), s.P(0.65, 2.4, 46), s.P(0.8, 2.4, 62)];
  s.line(vine, '#4E8F3A', 2.5);
  for (const p of vine.slice(1)) s.ellipse(p[0] + 4, p[1], 4, 2.5, GREEN, '#3E7A2E', 1);
  const vine2 = [s.P(2.4, 2.2, 10), s.P(2.4, 2.1, 28), s.P(2.4, 2.25, 44), s.P(2.4, 2.1, 62)];
  s.line(vine2, '#4E8F3A', 2.5);
  for (const p of vine2.slice(1)) s.ellipse(p[0] - 4, p[1], 4, 2.5, GREEN, '#3E7A2E', 1);
  const c = s.P(1.5, 1.5, 70);
  for (const [dx, dy, r] of [[-34, -14, 18], [-12, -28, 24], [18, -24, 21], [38, -10, 15], [2, -8, 20], [-20, -4, 14], [24, -2, 14]]) {
    s.circle(c[0] + dx, c[1] + dy, r, '#FFFFFF', '#8EA4BC', 2);
  }
  for (const [dx, dy, r] of [[-12, -28, 20], [18, -24, 17], [2, -8, 16]]) {
    s.circle(c[0] + dx - 2, c[1] + dy - 2, r, '#FFFFFF', 'none', 0);
  }
  return s;
}

function wuerfelstapel() {
  const s = new Sym('wuerfelstapel', 290); s.plinth();
  const cols = {
    r: [['#F5A49A', '#E0533F', '#B23A28'], '#7A2416'], b: [['#A9C8EA', '#5B8FB8', '#3E6F98'], '#24486A'],
    y: [['#FBE4A0', '#F2C14E', '#C99A2A'], '#7A5C10'], g: [['#BFE3AE', '#6DBA5A', '#4E9A3E'], '#2F6024'],
  };
  const e = 0.6;
  const cubes = [[0.6, 1.8, 0, 'g'], [1.2, 1.8, 0, 'y'], [1.8, 1.8, 0, 'r'], [0.6, 1.2, 0, 'b'], [1.2, 1.2, 0, 'r'], [1.8, 1.2, 0, 'g'],
    [1.2, 0.6, 0, 'y'], [1.8, 0.6, 0, 'b'], [0.6, 0.6, 0, 'y'],
    [0.9, 1.5, 1, 'b'], [1.5, 1.5, 1, 'y'], [0.9, 0.9, 1, 'g'], [1.5, 0.9, 1, 'r'], [1.2, 1.2, 2, 'r']];
  const sorted = [...cubes].sort((p, q) => (p[2] - q[2]) || ((p[0] + p[1]) - (q[0] + q[1])));
  for (const [x, y, l, c] of sorted) s.box(x, y, x + e, y + e, 8 + l * 22, 22, ...cols[c], 1.6);
  return s;
}

function rutsche() {
  const s = new Sym('rutsche', 280); s.plinth();
  for (const [x, y] of [[0.5, 0.5], [1.3, 0.5], [0.5, 1.3]]) s.box(x, y, x + 0.12, y + 0.12, 8, 76, ...WOOD, 1.2);
  s.box(0.45, 0.45, 1.45, 1.45, 76, 8, ...WOOD);
  s.pyramid(0.45, 0.45, 1.45, 1.45, 84, 34, ...ROOF_PUR);
  s.box(1.3, 1.3, 1.42, 1.42, 8, 76, ...WOOD, 1.2);
  const sig = (t) => 1 / (1 + Math.exp(-10 * (t - 0.5)));
  const left = [], right = [];
  for (let i = 0; i < 21; i++) {
    const t = i / 20;
    const gx = 1.45 + 1.3 * t, gy = 0.95, z = 82 - 72 * sig(t);
    left.push(s.P(gx, gy + 0.22, z)); right.push(s.P(gx, gy - 0.22, z));
  }
  s.poly([...left, ...[...right].reverse()], YEL, '#8C6A10', 2);
  s.line(left, '#C99A2A', 3); s.line(right, '#C99A2A', 3);
  for (let z = 16; z < 76; z += 14) s.line([s.P(0.5, 1.45, z), s.P(0.62, 1.45, z)], '#6E4A22', 1.5);
  return s;
}

function schuessel() {
  const s = new Sym('schuessel', 230); s.plinth();
  const c = s.P(1.5, 1.5, 8);
  [[88, 44, 34, '#D3CAB7'], [74, 37, 26, '#C3D79A'], [58, 29, 18, '#A9CE7A'], [40, 20, 10, '#8CC05E'], [22, 11, 3, '#73AE48']].forEach(([rx, ry, dz, col], i) => {
    s.ellipse(c[0], c[1] - dz, rx, ry, col, i === 0 ? '#6E6656' : '#4E7A34', i === 0 ? 2 : 1.4);
  });
  s.path(`M${c[0] - 88},${c[1] - 34} L${c[0] - 88},${c[1] - 26} A88,44 0 0 0 ${c[0] + 88},${c[1] - 26} L${c[0] + 88},${c[1] - 34} A88,44 0 0 1 ${c[0] - 88},${c[1] - 34} Z`, '#B8AE96', '#6E6656', 2);
  s.line([[c[0], c[1] - 4], [c[0], c[1] - 40]], '#5A4632', 2);
  s.poly([[c[0], c[1] - 40], [c[0] + 16, c[1] - 34], [c[0], c[1] - 28]], RED, '#8C2A1E', 1.2);
  return s;
}

function wassermuehle() {
  const s = new Sym('wassermuehle', 270); s.plinth();
  s.box(1.2, 0.4, 2.6, 1.8, 8, 46, ...STONE);
  s.gable_y(1.2, 0.4, 2.6, 1.8, 54, 28, ...ROOF_PUR);
  s.quadL(1.7, 2.05, 1.8, 8, 34, '#6E4A22', '#3E2914');
  s.poly([s.P(0.5, 2.15, 8), s.P(2.7, 2.15, 8), s.P(2.7, 2.6, 8), s.P(0.5, 2.6, 8)], BLUE, '#2F5B80', 1.5);
  const c = s.P(1.6, 2.05, 40);
  s.ellipse(c[0], c[1], 30, 36, 'none', '#6E4A22', 6);
  s.ellipse(c[0], c[1], 30, 36, 'none', '#B5844A', 2.5);
  for (let k = 0; k < 8; k++) {
    const a = Math.PI * k / 4;
    s.line([c, [c[0] + 30 * Math.cos(a), c[1] + 36 * Math.sin(a)]], '#8E6237', 2);
    const x = c[0] + 31 * Math.cos(a), y = c[1] + 37 * Math.sin(a);
    s.poly([[x - 4, y - 4], [x + 4, y - 4], [x + 4, y + 4], [x - 4, y + 4]], '#B5844A', '#6E4A22', 1);
  }
  s.circle(c[0], c[1], 5, '#8E6237', '#3E2914', 1.2);
  const up0 = s.P(1.05, 2.1, 82), up1 = s.P(1.05, 2.1, 22);
  for (let i = 0; i < 3; i++) {
    const y = up1[1] - 14 - i * 16;
    s.line([[up0[0] - 34 - 6, y + 6], [up0[0] - 34, y], [up0[0] - 34 + 6, y + 6]], '#2F5B80', 2.5);
  }
  return s;
}

function stellwerk() {
  const s = new Sym('stellwerk', 280); s.plinth();
  s.box(0.4, 0.4, 1.5, 1.5, 8, 38, ...PUR);
  s.box(0.35, 0.35, 1.55, 1.55, 46, 30, ['#F4F0FF', '#D9D2F7', '#B7ACE8'], '#4B4190');
  s.windowsL(0.35, 1.55, 1.55, 52, 70, 4, GLASS, '#4B4190', 0.2);
  s.windowsR(0.35, 1.55, 1.55, 52, 70, 3, '#CFE3EC', '#4B4190', 0.22);
  s.gable_x(0.35, 0.35, 1.55, 1.55, 76, 22, ...ROOF_PUR);
  s.quadL(0.8, 1.1, 1.5, 8, 30, '#4B4190', '#3C3380');
  s.rail([[2.0, 2.95], [2.0, 2.2]]);
  s.rail([[2.0, 2.2], [2.25, 1.6], [2.6, 0.9], [2.75, 0.4]]);
  s.rail([[2.0, 2.2], [2.05, 1.4], [2.05, 0.3]]);
  s.rail([[2.0, 2.2], [1.7, 2.3], [0.3, 2.5]]);
  const m = s.P(2.6, 2.7, 8), t = s.P(2.6, 2.7, 72);
  s.line([m, t], '#5B6170', 3);
  s.poly([[t[0] - 6, t[1]], [t[0] + 6, t[1]], [t[0] + 6, t[1] + 26], [t[0] - 6, t[1] + 26]], '#3A3F4A', '#1E2228', 1.2);
  s.circle(t[0], t[1] + 7, 3.5, RED, 'none', 0, 'k'); s.circle(t[0], t[1] + 18, 3.5, GREEN, 'none', 0, 'k');
  return s;
}

function schaltwerk() {
  const s = new Sym('schaltwerk', 270); s.plinth();
  const P = s.P.bind(s);
  const x0 = 0.4, x1 = 2.6, y0 = 0.8, y1 = 1.9, z0 = 8;
  const hL = 34, hR = 104;
  const zt = (x) => z0 + (x <= 1.4 ? hL : hL + (hR - hL) * (x - 1.4) / (x1 - 1.4));
  s.poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, zt(x1)), P(x1, y0, zt(x1))], PUR[0][2], PUR[1]);
  s.poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, zt(x1)), P(1.4, y1, zt(1.4)), P(x0, y1, zt(x0))], PUR[0][1], PUR[1]);
  s.poly([P(x0, y0, zt(x0)), P(1.4, y0, zt(1.4)), P(x1, y0, zt(x1)), P(x1, y1, zt(x1)), P(1.4, y1, zt(1.4)), P(x0, y1, zt(x0))], '#6E61C0', '#3C3380');
  s.line([P(x0, y1, zt(x0)), P(1.4, y1, zt(1.4)), P(x1, y1, zt(x1))], '#FFE27A', 5);
  s.line([P(x0, y1, zt(x0)), P(1.4, y1, zt(1.4)), P(x1, y1, zt(x1))], '#C99A2A', 1.5);
  const g = [P(0.7, y1, 26), P(1.4, y1, 26), P(2.2, y1, 66)];
  s.line(g, '#FFE27A', 6); s.line(g, '#F2A13C', 2.2);
  s.line([P(0.6, y1, 18), P(0.6, y1, 72)], '#3C3380', 1.2); s.line([P(0.6, y1, 26), P(2.4, y1, 26)], '#3C3380', 1.2);
  for (const x of [2.3]) {
    const a = P(x, y1, 14), b = [a[0] + 8, a[1] - 16];
    s.line([a, b], '#3A3F4A', 3); s.circle(b[0], b[1], 3.6, RED, '#7A2416', 1, 'k');
  }
  s.quadL(0.75, 1.05, y1, 8, 22, '#3C3380', '#2A2468');
  return s;
}

function kranwerkstatt() {
  const s = new Sym('kranwerkstatt', 300); s.plinth();
  s.box(1.1, 1.1, 2.6, 2.4, 8, 36, ...PUR);
  s.gable_x(1.1, 1.1, 2.6, 2.4, 44, 22, ...ROOF_PUR);
  s.quadL(1.6, 2.0, 2.4, 8, 32, '#4B4190', '#3C3380');
  const base = s.P(0.6, 0.9, 8), top = s.P(0.6, 0.9, 170);
  for (const dx of [-5, 5]) s.line([[base[0] + dx, base[1]], [top[0] + dx, top[1]]], '#C99A2A', 2.5);
  for (let i = 0; i < 10; i++) {
    const y = base[1] - i * 16;
    s.line([[base[0] - 5, y], [base[0] + 5, y - 16]], '#C99A2A', 1.2);
  }
  const jibEnd = [top[0] + 96, top[1] + 4];
  s.line([[top[0] - 24, top[1]], jibEnd], '#C99A2A', 4);
  s.line([[top[0], top[1] - 18], jibEnd], '#8C6A10', 1.2); s.line([[top[0], top[1] - 18], [top[0] - 24, top[1]]], '#8C6A10', 1.2);
  s.poly([[top[0] - 28, top[1] - 2], [top[0] - 16, top[1] - 2], [top[0] - 16, top[1] + 10], [top[0] - 28, top[1] + 10]], '#5B6170', '#2E3138', 1);
  const hx = top[0] + 80;
  s.line([[hx, top[1] + 3], [hx, top[1] + 60]], '#3A3F4A', 1.4);
  const bx = hx, by = top[1] + 60;
  s.poly([[bx - 14, by + 7], [bx, by], [bx + 14, by + 7], [bx, by + 14]], '#F5A49A', '#7A2416', 1.3);
  s.poly([[bx - 14, by + 7], [bx, by + 14], [bx, by + 30], [bx - 14, by + 23]], RED, '#7A2416', 1.3);
  s.poly([[bx + 14, by + 7], [bx, by + 14], [bx, by + 30], [bx + 14, by + 23]], '#B23A28', '#7A2416', 1.3);
  for (const [x, y, c] of [[0.4, 2.2, 'b'], [0.75, 2.4, 'y']]) {
    const cols = { b: [['#A9C8EA', '#5B8FB8', '#3E6F98'], '#24486A'], y: [['#FBE4A0', '#F2C14E', '#C99A2A'], '#7A5C10'] }[c];
    s.box(x, y, x + 0.4, y + 0.4, 8, 16, ...cols, 1.4);
  }
  return s;
}

function zahnraeder() {
  const s = new Sym('zahnraeder', 270); s.plinth();
  s.box(0.5, 0.5, 2.5, 2.5, 8, 20, ...WOOD);
  const c = s.P(1.5, 1.5, 28);
  s.gear(c[0] - 24, c[1] - 62, 42, 12, '#C98049', '#7A421C');
  s.gear(c[0] + 36, c[1] - 36, 28, 9, '#E2A472', '#8C4F24');
  s.gear(c[0] + 10, c[1] - 100, 22, 8, '#E2A472', '#8C4F24');
  s.gear(c[0] - 44, c[1] - 18, 18, 7, '#D9925A', '#8C4F24');
  return s;
}

function sanduhr() {
  const s = new Sym('sanduhr', 290); s.plinth();
  s.cyl(1.5, 1.5, 0.8, 8, 14, ['#BDB1F0', '#9184D8', '#6E61C0'], '#3C3380');
  const cb = s.P(1.5, 1.5, 22), ct = s.P(1.5, 1.5, 150);
  const rx = 0.62 * T * SQ2;
  const mid = [cb[0], (cb[1] + ct[1]) / 2];
  for (const x of [-rx * 1.1, rx * 1.1]) s.line([[cb[0] + x, cb[1] - 2], [ct[0] + x, ct[1] + 2]], '#6E4A22', 4);
  s.path(`M${f1(cb[0] - rx)},${f1(cb[1])} C${f1(cb[0] - rx)},${f1(mid[1] + 20)} ${f1(mid[0] - 6)},${f1(mid[1] + 8)} ${f1(mid[0] - 5)},${f1(mid[1])} `
    + `C${f1(mid[0] - 6)},${f1(mid[1] - 8)} ${f1(ct[0] - rx)},${f1(mid[1] - 20)} ${f1(ct[0] - rx)},${f1(ct[1])} L${f1(ct[0] + rx)},${f1(ct[1])} `
    + `C${f1(ct[0] + rx)},${f1(mid[1] - 20)} ${f1(mid[0] + 6)},${f1(mid[1] - 8)} ${f1(mid[0] + 5)},${f1(mid[1])} `
    + `C${f1(mid[0] + 6)},${f1(mid[1] + 8)} ${f1(cb[0] + rx)},${f1(mid[1] + 20)} ${f1(cb[0] + rx)},${f1(cb[1])} Z`, GLASS, '#5B8FB8', 2);
  s.path(`M${f1(ct[0] - rx * 0.7)},${f1(mid[1] - 34)} Q${f1(mid[0])},${f1(mid[1] - 44)} ${f1(ct[0] + rx * 0.7)},${f1(mid[1] - 34)} L${f1(mid[0])},${f1(mid[1] - 4)} Z`, YEL, '#B8861F', 1.2);
  s.line([[mid[0], mid[1] - 4], [mid[0], cb[1] - 18]], '#C99A2A', 1.5);
  s.path(`M${f1(cb[0] - rx * 0.85)},${f1(cb[1] - 2)} Q${f1(cb[0])},${f1(cb[1] - 40)} ${f1(cb[0] + rx * 0.85)},${f1(cb[1] - 2)} Z`, YEL, '#B8861F', 1.2);
  s.ellipse(ct[0], ct[1] - 4, rx * 1.2, rx * 0.6, '#BDB1F0', '#3C3380', 2);
  return s;
}

function blasenbrunnen() {
  const s = new Sym('blasenbrunnen', 280); s.plinth();
  const [cx, yt, rx, ry] = s.cyl(1.5, 1.5, 1.0, 8, 22, STONE[0], STONE[1]);
  s.ellipse(cx, yt + 2, rx - 8, ry - 4, '#8FC3E4', '#2F5B80', 1.5);
  s.cyl(1.5, 1.5, 0.12, 22, 34, ['#E9E3FC', '#BDB1F0', '#9184D8'], '#4B4190', 1.5);
  const top = s.P(1.5, 1.5, 58);
  for (const [dx, dy, r] of [[-30, -20, 9], [-8, -46, 13], [22, -30, 10], [40, -66, 7], [-36, -76, 11], [6, -92, 8], [28, -110, 12], [-18, -124, 6], [48, -26, 5]]) {
    const x = top[0] + dx, y = top[1] + dy;
    s.circle(x, y, r, '#E8F4FB', '#6FA8D6', 1.6, 'k');
    s.path(`M${f1(x - r * 0.5)},${f1(y - r * 0.2)} A${f1(r * 0.6)},${f1(r * 0.6)} 0 0 1 ${f1(x - r * 0.1)},${f1(y - r * 0.6)}`, 'none', '#FFFFFF', 1.8, 'k');
    s.circle(x + r * 0.35, y + r * 0.3, Math.max(1, r * 0.15), '#F4B6D2', 'none', 0, 'k');
  }
  return s;
}

function wegweiser() {
  const s = new Sym('wegweiser', 290); s.plinth();
  s.ellipse(...s.P(1.5, 1.5, 8), 40, 16, '#C3D79A', '#4E7A34', 1.5);
  const base = s.P(1.5, 1.5, 8), top = s.P(1.5, 1.5, 170);
  s.line([base, top], '#6E4A22', 6); s.line([base, top], '#B5844A', 2.5);
  const signs = [[150, 1, 20, PUR[0][1]], [130, -1, -10, TEA[0][1]], [112, 1, -25, YEL], [94, -1, 18, '#F2B9A3'], [76, 1, 8, '#A9C8EA'], [58, -1, -18, PUR[0][2]]];
  for (const [z, d, ang, col] of signs) {
    const [x, y] = s.P(1.5, 1.5, z);
    const a = rad(ang);
    const L = 58, w = 9;
    const ux = d * Math.cos(a), uy = Math.sin(a) * 0.6;
    const p0 = [x + ux * 2, y + uy * 2];
    const pts = [[p0[0], p0[1] - w], [p0[0] + ux * L, p0[1] + uy * L - w], [p0[0] + ux * (L + 12), p0[1] + uy * (L + 12)],
      [p0[0] + ux * L, p0[1] + uy * L + w], [p0[0], p0[1] + w]];
    s.poly(pts, col, '#3A342C', 1.6);
  }
  s.circle(top[0], top[1] - 2, 5, '#B5844A', '#6E4A22', 1.2);
  return s;
}

function baumhaeuser() {
  const s = new Sym('baumhaeuser', 300); s.plinth();
  const tree = (gx, gy, h, houseCols) => {
    const [cx, yt] = s.cyl(gx, gy, 0.12, 8, h, DARKWOOD[0], DARKWOOD[1], 1.5);
    for (const [dx, dy, r] of [[-24, 6, 20], [22, 4, 20], [0, -14, 24], [-10, 20, 16], [14, 20, 16]]) {
      s.circle(cx + dx, yt + dy - 10, r, '#6DBA5A', '#3E7A2E', 1.8);
    }
    const x0 = gx - 0.32, y0 = gy - 0.32;
    s.box(x0, y0, x0 + 0.64, y0 + 0.64, h - 6, 6, ...WOOD, 1.4);
    s.box(x0 + 0.08, y0 + 0.08, x0 + 0.56, y0 + 0.56, h, 22, ...houseCols, 1.6);
    s.gable_y(x0 + 0.08, y0 + 0.08, x0 + 0.56, y0 + 0.56, h + 22, 16, ...ROOF_PUR);
    return s.P(gx, gy, h);
  };
  const a = tree(0.6, 1.8, 92, PUR);
  const b = tree(2.1, 0.7, 70, [['#FCE6DC', '#F2B9A3', '#DA8769'], '#8F4A33']);
  const pa = [a[0] + 22, a[1] + 8], pb = [b[0] - 18, b[1] - 2];
  const mid = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2 + 22];
  s.path(`M${f1(pa[0])},${f1(pa[1])} Q${f1(mid[0])},${f1(mid[1])} ${f1(pb[0])},${f1(pb[1])}`, 'none', '#6E4A22', 2, 'k');
  s.path(`M${f1(pa[0])},${f1(pa[1] - 8)} Q${f1(mid[0])},${f1(mid[1] - 8)} ${f1(pb[0])},${f1(pb[1] - 8)}`, 'none', '#6E4A22', 1.2, 'k');
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    const x = (1 - t) ** 2 * pa[0] + 2 * (1 - t) * t * mid[0] + t * t * pb[0];
    const y = (1 - t) ** 2 * pa[1] + 2 * (1 - t) * t * mid[1] + t * t * pb[1];
    s.line([[x - 3, y - 1], [x + 3, y + 1]], '#B5844A', 3);
    s.line([[x, y], [x, y - 8]], '#6E4A22', 0.8);
  }
  return s;
}

function uhrwerk() {
  const s = new Sym('uhrwerk', 270); s.plinth();
  const c = s.P(1.5, 1.5, 8);
  s.ellipse(c[0], c[1] - 16, 84, 40, '#5B6170', '#2E3138', 2);
  s.ellipse(c[0], c[1] - 22, 84, 40, '#8E94A0', '#2E3138', 2);
  s.ellipse(c[0], c[1] - 22, 62, 28, '#E7DCC4', '#2E3138', 1.5);
  for (let k = 0; k < 10; k++) {
    const a = 2 * Math.PI * k / 10;
    const x = c[0] + 73 * Math.cos(a), y = c[1] - 22 + 34 * Math.sin(a);
    s.poly([[x - 5, y - 6], [x + 5, y - 6], [x + 5, y + 1], [x - 5, y + 1]], [RED, YEL, BLUE, GREEN][k % 4], '#3A342C', 1);
  }
  s.box(1.1, 1.3, 1.9, 1.7, 22, 60, ...WOOD);
  const f = s.P(1.5, 1.7, 100);
  s.circle(f[0], f[1] - 8, 30, '#FFF9EA', '#6E4A22', 3);
  for (let k = 0; k < 12; k++) {
    const a = 2 * Math.PI * k / 12;
    s.line([[f[0] + 24 * Math.cos(a), f[1] - 8 + 24 * Math.sin(a)], [f[0] + 27 * Math.cos(a), f[1] - 8 + 27 * Math.sin(a)]], '#6E4A22', 1.5);
  }
  s.line([[f[0], f[1] - 8], [f[0], f[1] - 28]], '#3A342C', 2.5);
  s.line([[f[0], f[1] - 8], [f[0] + 14, f[1] - 2]], '#3A342C', 2.5);
  s.gear(f[0] - 44, f[1] + 18, 14, 8, '#E2A472', '#8C4F24');
  return s;
}

function scheinwerfer() {
  const s = new Sym('scheinwerfer', 280); s.plinth();
  const [cx, yt, rx, ry] = s.cyl(1.5, 1.5, 1.0, 8, 44, ['#E9E3FC', '#BDB1F0', '#9184D8'], '#4B4190');
  for (let k = 0; k < 6; k++) {
    const a = Math.PI * (0.15 + 0.7 * k / 5);
    const px = cx - rx * Math.cos(a) * 0.95, py = yt + ry * Math.sin(a) * 0.95;
    s.poly([[px - 6, py + 14], [px + 6, py + 14], [px + 6, py + 32], [px - 6, py + 32]], '#FFF3C4', '#4B4190', 1.2);
  }
  const lamps = [];
  for (let k = 0; k < 6; k++) {
    const a = 2 * Math.PI * k / 6 + 0.3;
    lamps.push([cx + (rx - 12) * Math.cos(a), yt + (ry - 6) * Math.sin(a)]);
  }
  const tgt = [cx, yt - 92];
  for (const [x, y] of lamps) s.poly([[x - 3, y - 10], [tgt[0] - 4, tgt[1]], [tgt[0] + 4, tgt[1]], [x + 3, y - 10]], '#FFF3C4', 'none', 0, 'k');
  s.circle(tgt[0], tgt[1], 10, '#FFE27A', '#C99A2A', 1.5, 'k');
  for (const [x, y] of lamps) {
    s.poly([[x - 6, y], [x + 6, y], [x + 4, y - 12], [x - 4, y - 12]], '#3A3F4A', '#1E2228', 1.2, 'k');
    s.ellipse(x, y - 12, 4, 2, '#FFE27A', 'none', 0, 'k');
  }
  return s;
}

function augenturm() {
  const s = new Sym('augenturm', 310); s.plinth();
  const [cx, yt] = s.cyl(1.5, 1.5, 0.55, 8, 130, ['#E9E3FC', '#BDB1F0', '#9184D8'], '#4B4190');
  for (const z of [40, 80]) {
    const b = s.P(1.5, 1.5, z);
    s.poly([[b[0] - 10, b[1] + 8], [b[0] - 2, b[1] + 8], [b[0] - 2, b[1] - 8], [b[0] - 10, b[1] - 8]], GLASS, '#4B4190', 1.2);
  }
  const d = s.P(1.5, 1.5, 22);
  s.poly([[d[0] - 8, d[1] + 10], [d[0] + 6, d[1] + 10], [d[0] + 6, d[1] - 14], [d[0] - 8, d[1] - 14]], '#4B4190', '#3C3380', 1.2);
  const e = [cx, yt - 30];
  s.circle(e[0], e[1], 34, '#FFFFFF', '#4B4190', 2.5);
  s.circle(e[0] - 6, e[1] + 2, 17, '#5B8FB8', '#24486A', 1.5);
  s.circle(e[0] - 7, e[1] + 2, 8, '#1E2228', 'none', 0);
  s.circle(e[0] - 11, e[1] - 3, 3.5, '#FFFFFF', 'none', 0);
  s.path(`M${e[0] - 36},${e[1] - 6} Q${e[0]},${e[1] - 46} ${e[0] + 36},${e[1] - 6}`, 'none', '#4B4190', 3, 'k');
  for (let k = 0; k < 5; k++) {
    const x = e[0] - 24 + k * 12;
    s.line([[x, e[1] - 30 + Math.abs(k - 2) * 4], [x + (k - 2) * 2, e[1] - 40 + Math.abs(k - 2) * 4]], '#4B4190', 2);
  }
  return s;
}

function zwillingstuerme() {
  const s = new Sym('zwillingstuerme', 290); s.plinth();
  s.box(0.3, 1.8, 1.0, 2.5, 8, 110, ...PUR);
  s.pyramid(0.25, 1.75, 1.05, 2.55, 118, 34, ...ROOF_PUR);
  s.box(1.8, 0.3, 2.5, 1.0, 8, 96, ...TEA);
  s.pyramid(1.75, 0.25, 2.55, 1.05, 104, 30, ...ROOF_TEA);
  s.windowsL(0.3, 1.0, 2.5, 40, 56, 2, LIGHT, '#4B4190'); s.windowsL(0.3, 1.0, 2.5, 76, 92, 2, LIGHT, '#4B4190');
  s.windowsL(1.8, 2.5, 1.0, 36, 52, 2, LIGHT, '#2F6E5A'); s.windowsL(1.8, 2.5, 1.0, 66, 82, 2, LIGHT, '#2F6E5A');
  const p = s.P(1.0, 2.15, 70);
  s.poly([[p[0] + 4, p[1] - 10], [p[0] + 26, p[1] - 4], [p[0] + 24, p[1] + 10], [p[0] + 4, p[1] + 8]], '#FBF2DF', '#6E4A22', 1.3, 'k');
  [RED, BLUE, YEL].forEach((c, i) => s.circle(p[0] + 10 + i * 5, p[1] - 1 + (i % 2) * 4, 2.2, c, 'none', 0, 'k'));
  const q = s.P(1.8, 0.65, 62);
  s.circle(q[0] - 14, q[1] - 4, 10, GLASS, '#2F6E5A', 2.5, 'k');
  s.line([[q[0] - 7, q[1] + 3], [q[0] + 2, q[1] + 12]], '#2F6E5A', 3.5);
  return s;
}

function federkiel() {
  const s = new Sym('federkiel', 290); s.plinth();
  s.box(0.7, 0.7, 2.3, 2.3, 8, 8, ...STONE);
  const [cx, yt, rx, ry] = s.cyl(1.5, 1.5, 0.55, 16, 50, ['#5A5F70', '#3F4452', '#2C303B'], '#1E2228');
  s.path(`M${f1(cx - rx)},${f1(yt + 22)} A${f1(rx)},${f1(ry)} 0 0 0 ${f1(cx + rx)},${f1(yt + 22)} L${f1(cx + rx)},${f1(yt + 34)} A${f1(rx)},${f1(ry)} 0 0 1 ${f1(cx - rx)},${f1(yt + 34)} Z`, '#E9E3FC', '#4B4190', 1.5);
  s.cyl(1.5, 1.5, 0.3, 66, 8, ['#5A5F70', '#3F4452', '#2C303B'], '#1E2228', 1.5);
  s.ellipse(cx, yt - 8, rx * 0.5, ry * 0.5, '#1E2A4A', '#1E2228', 1);
  const a = [cx + 2, yt - 8];
  const tip = [a[0] + 44, a[1] - 120];
  s.path(`M${f1(a[0])},${f1(a[1])} C${f1(a[0] + 10)},${f1(a[1] - 30)} ${f1(tip[0] - 30)},${f1(tip[1] + 40)} ${f1(tip[0])},${f1(tip[1])} `
    + `C${f1(tip[0] - 4)},${f1(tip[1] + 30)} ${f1(a[0] + 30)},${f1(a[1] - 40)} ${f1(a[0] + 8)},${f1(a[1] - 20)} `
    + `C${f1(a[0] - 26)},${f1(a[1] - 50)} ${f1(tip[0] - 60)},${f1(tip[1] + 30)} ${f1(tip[0])},${f1(tip[1])}`, '#FBF6EA', '#8A7A5A', 2);
  s.line([a, [tip[0] - 6, tip[1] + 14]], '#B9AC8E', 1.5);
  for (const t of [0.35, 0.5, 0.65, 0.8]) {
    const x = a[0] + (tip[0] - a[0]) * t, y = a[1] + (tip[1] - a[1]) * t;
    s.line([[x, y], [x - 12, y - 4]], '#D8CDB2', 1.2);
  }
  return s;
}

function leuchtturm() {
  const s = new Sym('leuchtturm', 320); s.plinth();
  s.box(1.7, 1.6, 2.6, 2.5, 8, 26, ...WHITE);
  s.gable_x(1.7, 1.6, 2.6, 2.5, 34, 18, ...ROOF_COR);
  const P = s.P.bind(s);
  const b = P(1.2, 1.2, 8), t = P(1.2, 1.2, 150);
  const rb = 30, rt = 18;
  const n = 5;
  for (let i = 0; i < n; i++) {
    const z0 = i / n, z1 = (i + 1) / n;
    const y0 = b[1] + (t[1] - b[1]) * z0, y1 = b[1] + (t[1] - b[1]) * z1;
    const r0 = rb + (rt - rb) * z0, r1 = rb + (rt - rb) * z1;
    s.poly([[b[0] - r0, y0], [b[0] + r0, y0], [b[0] + r1, y1], [b[0] - r1, y1]], i % 2 === 0 ? RED : '#FFFFFF', '#8C2A1E', 1.6);
    s.poly([[b[0] + r0 * 0.35, y0], [b[0] + r0, y0], [b[0] + r1, y1], [b[0] + r1 * 0.35, y1]], i % 2 === 0 ? '#B23A28' : '#D9D3C4', 'none', 0);
  }
  s.ellipse(t[0], t[1], 26, 8, '#5B6170', '#2E3138', 1.5);
  s.poly([[t[0] - 14, t[1]], [t[0] + 14, t[1]], [t[0] + 14, t[1] - 22], [t[0] - 14, t[1] - 22]], '#FFE27A', '#2E3138', 1.5);
  s.poly([[t[0] - 18, t[1] - 22], [t[0] + 18, t[1] - 22], [t[0], t[1] - 40]], RED, '#8C2A1E', 1.5);
  for (const d of [-1, 1]) {
    s.poly([[t[0] + d * 14, t[1] - 16], [t[0] + d * 70, t[1] - 30], [t[0] + d * 70, t[1] - 4]], '#FFF3C4', 'none', 0, 'k');
  }
  return s;
}

function destille() {
  const s = new Sym('destille', 280); s.plinth();
  s.box(0.4, 1.1, 1.4, 2.1, 8, 24, ...STONE);
  s.quadL(0.7, 1.1, 2.1, 10, 24, '#F08A3C', '#B8561E', 1);
  const c = s.P(0.9, 1.6, 32);
  s.circle(c[0], c[1] - 26, 30, '#D9925A', '#7A421C', 2.5);
  s.circle(c[0] - 10, c[1] - 36, 7, '#F2C08F', 'none', 0);
  s.poly([[c[0] - 5, c[1] - 54], [c[0] + 5, c[1] - 54], [c[0] + 4, c[1] - 68], [c[0] - 4, c[1] - 68]], '#C98049', '#7A421C', 1.5);
  s.cyl(2.25, 0.85, 0.34, 8, 58, ['#C9A06A', '#A97C45', '#865D2E'], '#5A3B18', 1.8);
  for (const z of [18, 30, 42, 54]) {
    const p = s.P(2.25, 0.85, z);
    s.ellipse(p[0], p[1], 24, 9, 'none', '#E2A472', 2.5, 'k');
  }
  const top = s.P(2.25, 0.85, 72);
  const d = `M${f1(c[0])},${f1(c[1] - 68)} C${f1(c[0] + 16)},${f1(c[1] - 112)} ${f1(top[0] - 16)},${f1(top[1] - 28)} ${f1(top[0])},${f1(top[1] - 4)}`;
  s.path(d, 'none', '#7A421C', 7, 'k'); s.path(d, 'none', '#E2A472', 3, 'k');
  const a = s.P(2.45, 1.15, 14), b = s.P(2.5, 2.0, 30);
  s.line([a, s.P(2.5, 1.5, 14), b], '#7A421C', 3);
  const f = s.P(2.5, 2.35, 8);
  s.path(`M${f1(f[0] - 4)},${f1(f[1] - 26)} L${f1(f[0] - 4)},${f1(f[1] - 16)} C${f1(f[0] - 16)},${f1(f[1] - 12)} ${f1(f[0] - 16)},${f1(f[1] + 2)} ${f1(f[0])},${f1(f[1] + 2)} `
    + `C${f1(f[0] + 16)},${f1(f[1] + 2)} ${f1(f[0] + 16)},${f1(f[1] - 12)} ${f1(f[0] + 4)},${f1(f[1] - 16)} L${f1(f[0] + 4)},${f1(f[1] - 26)} Z`, GLASS, '#5B8FB8', 1.5);
  s.path(`M${f1(f[0] - 12)},${f1(f[1] - 6)} C${f1(f[0] - 10)},${f1(f[1] + 1)} ${f1(f[0] + 10)},${f1(f[1] + 1)} ${f1(f[0] + 12)},${f1(f[1] - 6)} Z`, '#E3B85A', 'none', 0);
  s.circle(b[0], b[1] + 10, 2.2, '#E3B85A', 'none', 0, 'k');
  return s;
}

function sternwarte() {
  const s = new Sym('sternwarte', 290); s.plinth();
  s.cyl(1.5, 1.5, 0.95, 8, 38, ['#E9E3FC', '#BDB1F0', '#9184D8'], '#4B4190');
  const [cx, cy] = s.dome(1.5, 1.5, 0.95, 46, 74, ['#EEF0F4', '#D5D8DE', '#AEB3BE'], '#5B6170');
  s.poly([[cx - 9, cy - 74 * 0.97], [cx + 7, cy - 74 * 0.97], [cx + 9, cy + 4], [cx - 7, cy + 4]], '#3A3F4A', '#1E2228', 1.2);
  const t0 = [cx + 1, cy - 46], t1 = [cx + 42, cy - 86];
  s.line([t0, t1], '#1E2228', 12); s.line([t0, t1], '#8E94A0', 8);
  s.ellipse(t1[0], t1[1], 4.5, 6, '#6FA8D6', '#1E2228', 1.2);
  const d = s.P(1.5, 1.5 + 0.95, 8);
  s.poly([[d[0] - 12, d[1]], [d[0] + 6, d[1]], [d[0] + 6, d[1] - 26], [d[0] - 12, d[1] - 26]], '#4B4190', '#3C3380', 1.2);
  for (const [dx, dy] of [[-64, -128], [56, -150], [-26, -176], [74, -96]]) {
    const x = cx + dx, y = cy + dy;
    s.path(`M${x},${y - 6} L${x + 1.5},${y - 1.5} L${x + 6},${y} L${x + 1.5},${y + 1.5} L${x},${y + 6} L${x - 1.5},${y + 1.5} L${x - 6},${y} L${x - 1.5},${y - 1.5} Z`, YEL, '#C99A2A', 0.8, 'k');
  }
  return s;
}

// Aus proben.py: Neuron und Perzeptron
function gehirn() {
  const g = new Sym('gehirn', 280); g.plinth();
  g.box(0.6, 0.6, 2.4, 2.4, 8, 62, ...PUR);
  g.box(0.48, 0.48, 2.52, 2.52, 70, 7, ['#F4F0FF', '#CFC6F5', '#A398E0'], '#4B4190');
  g.quadL(1.25, 1.75, 2.4, 8, 36, '#5A4FA8', '#3C3380'); // Tür
  for (const x0 of [0.78, 1.95]) g.quadL(x0, x0 + 0.28, 2.4, 42, 58, '#F3EEFF', '#4B4190');
  for (const y0 of [0.85, 1.85]) g.quadR(y0, y0 + 0.28, 2.4, 42, 58, '#D9D2F7', '#4B4190');
  for (const y0 of [0.85, 1.85]) g.quadR(y0, y0 + 0.28, 2.4, 16, 32, '#D9D2F7', '#4B4190');
  const [cx, cy] = g.P(1.5, 1.5, 77);
  g.ellipse(cx + 22, cy - 8, 18, 13, '#F2A0C0', '#A63F69'); // Kleinhirn
  g.path(`M${cx - 52},${cy - 14} C${cx - 60},${cy - 58} ${cx - 10},${cy - 78} ${cx + 18},${cy - 66} C${cx + 52},${cy - 74} ${cx + 66},${cy - 36} ${cx + 50},${cy - 16} `
    + `C${cx + 44},${cy - 2} ${cx - 38},${cy + 4} ${cx - 52},${cy - 14} Z`, '#F7AFCB', '#A63F69', 2.5);
  g.path(`M${cx - 40},${cy - 46} C${cx - 30},${cy - 62} ${cx - 8},${cy - 66} ${cx + 6},${cy - 58}`, 'none', '#FFD9E8', 4, 'f'); // Glanz
  for (const d of [`M${cx - 6},${cy - 66} C${cx - 2},${cy - 48} ${cx - 10},${cy - 30} ${cx - 2},${cy - 12}`,
    `M${cx - 44},${cy - 30} C${cx - 34},${cy - 40} ${cx - 26},${cy - 24} ${cx - 16},${cy - 34}`,
    `M${cx - 36},${cy - 52} C${cx - 28},${cy - 44} ${cx - 20},${cy - 56} ${cx - 14},${cy - 46}`,
    `M${cx + 10},${cy - 50} C${cx + 20},${cy - 58} ${cx + 26},${cy - 44} ${cx + 36},${cy - 52}`,
    `M${cx + 12},${cy - 30} C${cx + 22},${cy - 38} ${cx + 30},${cy - 22} ${cx + 42},${cy - 30}`,
    `M${cx - 30},${cy - 14} C${cx - 22},${cy - 20} ${cx - 12},${cy - 10} ${cx - 4},${cy - 18}`]) {
    g.path(d, 'none', '#C25A85', 2, 'k');
  }
  return g;
}

// Aus proben.py: Gradientenabstieg
function kugelbahn() {
  const k = new Sym('kugelbahn', 262); k.plinth();
  const L = k.P(0.25, 2.75, 8), B = k.P(2.75, 2.75, 8), R = k.P(2.75, 0.25, 8);
  const pk = [k.OX - 10, k.OY + 48 - 112];
  k.path(`M${f1(L[0])},${f1(L[1])} C${f1(L[0] + 4)},${f1(L[1] - 62)} ${f1(pk[0] - 62)},${f1(pk[1])} ${f1(pk[0])},${f1(pk[1])} `
    + `C${f1(pk[0] + 62)},${f1(pk[1])} ${f1(R[0] - 4)},${f1(R[1] - 58)} ${f1(R[0])},${f1(R[1])} L${f1(B[0])},${f1(B[1])} Z`, '#7CC062', '#3E7A2E', 2.5);
  k.path(`M${f1(pk[0])},${f1(pk[1])} C${f1(pk[0] + 34)},${f1(pk[1] + 30)} ${f1(B[0] + 4)},${f1(B[1] - 50)} ${f1(B[0])},${f1(B[1])} `
    + `L${f1(R[0])},${f1(R[1])} C${f1(R[0] - 4)},${f1(R[1] - 58)} ${f1(pk[0] + 62)},${f1(pk[1])} ${f1(pk[0])},${f1(pk[1])} Z`, '#5EA24A', '#3E7A2E', 2);
  for (const [dx, dy] of [[-46, 52], [-20, 80], [30, 46], [-58, 96]]) {
    k.path(`M${f1(pk[0] + dx)},${f1(pk[1] + dy)} q4,-6 8,0 q4,-6 8,0`, 'none', '#4E8F3A', 1.5, 'k');
  }
  k.ellipse(B[0] - 40, B[1] - 8, 24, 9, '#5B8FB8', '#2F5B80');
  const track = [[pk[0] - 2, pk[1] + 6], [pk[0] + 26, pk[1] + 26], [pk[0] - 22, pk[1] + 46], [pk[0] + 22, pk[1] + 68],
    [pk[0] - 26, pk[1] + 90], [B[0] - 44, B[1] - 14]];
  const dd = 'M' + fmt(track);
  for (const [x, y] of track.slice(1, -1)) k.path(`M${f1(x)},${f1(y)} l0,9`, 'none', '#7A5230', 2.5, 'k');
  k.path(dd, 'none', '#7A5230', 6, 'k'); k.path(dd, 'none', '#E2B47E', 2, 'k');
  const bx = (track[2][0] + track[3][0]) / 2, by = (track[2][1] + track[3][1]) / 2 - 8;
  for (let i = 0; i < 3; i++) k.path(`M${f1(bx - 22 + i * 2)},${f1(by - 8 + i * 7)} l-10,-6`, 'none', '#FFFFFF', 2, 'k');
  k.circle(bx, by, 8, '#E0533F', '#8C2A1E', 2, 'k'); k.circle(bx - 3, by - 3, 2.5, '#FFB4A6', 'none', 0, 'k');
  k.path(`M${f1(pk[0] - 4)},${f1(pk[1] + 6)} l0,-30`, 'none', '#5A4632', 2, 'k');
  k.poly([[pk[0] - 4, pk[1] - 24], [pk[0] + 14, pk[1] - 18], [pk[0] - 4, pk[1] - 12]], '#8F82D6', '#4B4190', 1.5, 'k');
  return k;
}

const ALL = [buch, schmiede, wolkenhaus, wuerfelstapel, rutsche, schuessel, wassermuehle, stellwerk, schaltwerk, kranwerkstatt,
  zahnraeder, sanduhr, blasenbrunnen, wegweiser, baumhaeuser, uhrwerk, scheinwerfer, augenturm, zwillingstuerme,
  federkiel, leuchtturm, destille, sternwarte, gehirn, kugelbahn];

export function symbole() {
  return ALL.map((f) => { const s = f(); return { name: s.name, svg: s.svg() }; });
}
