// Zeichenbibliothek für die isometrischen Symbole der Wissenskarte (DEVELOPMENT_PLAN §3.4).
// Bodenkachel 64 × 32, Grundfläche eines Wahrzeichens 3 × 3 Kacheln (Raute 192 × 96), Anker = vordere Spitze unten
// mittig. Bodenkoordinaten (gx, gy) in Kacheln, Höhe z in SVG-Einheiten. Licht von oben links: linke Wand mittel,
// rechte dunkel. Portiert aus dem Python-Prototyp; Zahlen werden wie dort mit einer Nachkommastelle geschrieben.

export const T = 32;
export const SQ2 = Math.SQRT2;
export const f1 = (v) => v.toFixed(1);
export const fmt = (pts) => pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' L');

export class Sym {
  constructor(name, H = 280, W = 192) {
    this.name = name; this.W = W; this.H = H;
    this.OX = W / 2; this.OY = H - 96;
    this.f = []; this.k = [];
  }

  // --- Projektion ---
  P(gx, gy, z = 0) { return [this.OX + T * (gx - gy), this.OY + T / 2 * (gx + gy) - z]; }

  // --- Grundelemente ---
  _add(el, grp) { (grp === 'f' ? this.f : this.k).push(el); }
  poly(pts, fill, stroke, sw = 2, grp = 'f') { this._add(`<path d="M${fmt(pts)} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`, grp); }
  path(d, fill, stroke, sw = 2, grp = 'f', extra = '') { this._add(`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`, grp); }
  line(pts, stroke, sw = 2, grp = 'k', extra = '') { this.path('M' + fmt(pts), 'none', stroke, sw, grp, extra); }
  circle(x, y, r, fill, stroke, sw = 1.5, grp = 'f') { this._add(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`, grp); }
  ellipse(x, y, rx, ry, fill, stroke, sw = 2, grp = 'f') { this._add(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`, grp); }
  text(t) { this._add(t, 'f'); }   // roher Text (nur für Sonderfälle)

  // --- Körper ---
  box(x0, y0, x1, y1, z0, h, cols, stroke, sw = 2) {
    const [top, left, right] = cols, P = (a, b, c) => this.P(a, b, c);
    this.poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z0 + h), P(x1, y0, z0 + h)], right, stroke, sw);
    this.poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z0 + h), P(x0, y1, z0 + h)], left, stroke, sw);
    this.poly([P(x0, y0, z0 + h), P(x1, y0, z0 + h), P(x1, y1, z0 + h), P(x0, y1, z0 + h)], top, stroke, sw);
  }
  // Rechteck auf einer linken Wand (Ebene y = konst.)
  quadL(x0, x1, y, z0, z1, fill, stroke, sw = 1.5, grp = 'f') { const P = (a, b, c) => this.P(a, b, c); this.poly([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], fill, stroke, sw, grp); }
  // Rechteck auf einer rechten Wand (Ebene x = konst.)
  quadR(y0, y1, x, z0, z1, fill, stroke, sw = 1.5, grp = 'f') { const P = (a, b, c) => this.P(a, b, c); this.poly([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], fill, stroke, sw, grp); }
  windowsL(x0, x1, y, z0, z1, n, fill, stroke, w = 0.22) { for (let i = 0; i < n; i++) { const c = x0 + (i + 0.5) * (x1 - x0) / n; this.quadL(c - w / 2, c + w / 2, y, z0, z1, fill, stroke); } }
  windowsR(y0, y1, x, z0, z1, n, fill, stroke, w = 0.22) { for (let i = 0; i < n; i++) { const c = y0 + (i + 0.5) * (y1 - y0) / n; this.quadR(c - w / 2, c + w / 2, x, z0, z1, fill, stroke); } }
  pyramid(x0, y0, x1, y1, z0, h, cols, stroke) {
    const [, left, right] = cols, P = (a, b, c) => this.P(a, b, c), a = P((x0 + x1) / 2, (y0 + y1) / 2, z0 + h);
    this.poly([P(x1, y0, z0), P(x1, y1, z0), a], right, stroke);
    this.poly([P(x0, y1, z0), P(x1, y1, z0), a], left, stroke);
  }
  // Satteldach, First entlang x
  gable_x(x0, y0, x1, y1, z0, h, cols, stroke, over = 0.08) {
    const [, left, right] = cols, P = (a, b, c) => this.P(a, b, c), ym = (y0 + y1) / 2;
    const r0 = P(x0 - over, ym, z0 + h), r1 = P(x1 + over, ym, z0 + h);
    this.poly([P(x1, y0 - over, z0 - 2), P(x1, y1 + over, z0 - 2), P(x1, ym, z0 + h)], right, stroke);
    this.poly([P(x0 - over, y1 + over, z0 - 2), P(x1 + over, y1 + over, z0 - 2), r1, r0], left, stroke);
  }
  // Satteldach, First entlang y
  gable_y(x0, y0, x1, y1, z0, h, cols, stroke, over = 0.08) {
    const [, left, right] = cols, P = (a, b, c) => this.P(a, b, c), xm = (x0 + x1) / 2;
    const r0 = P(xm, y0 - over, z0 + h), r1 = P(xm, y1 + over, z0 + h);
    this.poly([P(x1 + over, y0 - over, z0 - 2), P(x1 + over, y1 + over, z0 - 2), r1, r0], right, stroke);
    this.poly([P(x0, y1, z0 - 2), P(x1, y1, z0 - 2), P(xm, y1, z0 + h)], left, stroke);
  }
  // Senkrechter Zylinder; cols = (Deckel, Mantel hell, Mantel dunkel). Gibt [cx, yt, rx, ry] zurück.
  cyl(gx, gy, r, z0, h, cols, stroke, sw = 2) {
    const [top, side, dark] = cols, [cx, cy] = this.P(gx, gy, z0), rx = T * r * SQ2, ry = T * r * SQ2 / 2, yt = cy - h;
    this.path(`M${f1(cx - rx)},${f1(yt)} L${f1(cx - rx)},${f1(cy)} A${f1(rx)},${f1(ry)} 0 0 0 ${f1(cx + rx)},${f1(cy)} L${f1(cx + rx)},${f1(yt)} Z`, side, stroke, sw);
    this.path(`M${f1(cx)},${f1(yt + ry)} L${f1(cx)},${f1(cy + ry)} A${f1(rx)},${f1(ry)} 0 0 0 ${f1(cx + rx)},${f1(cy)} L${f1(cx + rx)},${f1(yt)} A${f1(rx)},${f1(ry)} 0 0 1 ${f1(cx)},${f1(yt + ry)} Z`, dark, 'none', 0);
    this.path(`M${f1(cx - rx)},${f1(yt)} L${f1(cx - rx)},${f1(cy)} A${f1(rx)},${f1(ry)} 0 0 0 ${f1(cx + rx)},${f1(cy)} L${f1(cx + rx)},${f1(yt)}`, 'none', stroke, sw);
    this.ellipse(cx, yt, rx, ry, top, stroke, sw);
    return [cx, yt, rx, ry];
  }
  cone(gx, gy, r, z0, h, cols, stroke) {
    const [, side, dark] = cols, [cx, cy] = this.P(gx, gy, z0), rx = T * r * SQ2, ry = T * r * SQ2 / 2, a = [cx, cy - h];
    this.path(`M${f1(a[0])},${f1(a[1])} L${f1(cx - rx)},${f1(cy)} A${f1(rx)},${f1(ry)} 0 0 0 ${f1(cx + rx)},${f1(cy)} Z`, side, stroke);
    this.path(`M${f1(a[0])},${f1(a[1])} L${f1(cx)},${f1(cy + ry)} A${f1(rx)},${f1(ry)} 0 0 0 ${f1(cx + rx)},${f1(cy)} Z`, dark, stroke, 1.2);
  }
  dome(gx, gy, r, z0, h, cols, stroke) {
    const [, side, dark] = cols, [cx, cy] = this.P(gx, gy, z0), rx = T * r * SQ2, ry = T * r * SQ2 / 2;
    this.path(`M${f1(cx - rx)},${f1(cy)} C${f1(cx - rx)},${f1(cy - h * 1.3)} ${f1(cx + rx)},${f1(cy - h * 1.3)} ${f1(cx + rx)},${f1(cy)} A${f1(rx)},${f1(ry)} 0 0 1 ${f1(cx - rx)},${f1(cy)} Z`, side, stroke);
    this.path(`M${f1(cx + rx * 0.15)},${f1(cy - h * 0.97)} C${f1(cx + rx * 0.8)},${f1(cy - h * 0.8)} ${f1(cx + rx)},${f1(cy - h * 0.4)} ${f1(cx + rx)},${f1(cy)} A${f1(rx)},${f1(ry)} 0 0 1 ${f1(cx + rx * 0.2)},${f1(cy + ry * 0.98)} C${f1(cx + rx * 0.5)},${f1(cy - h * 0.3)} ${f1(cx + rx * 0.4)},${f1(cy - h * 0.7)} ${f1(cx + rx * 0.15)},${f1(cy - h * 0.97)} Z`, dark, 'none', 0);
    return [cx, cy, rx, ry];
  }
  ball(x, y, r, fill, stroke, hl = '#FFFFFF', grp = 'f') {
    this.circle(x, y, r, fill, stroke, 1.5, grp);
    this.circle(x - r * 0.35, y - r * 0.35, Math.max(1.2, r * 0.28), hl, 'none', 0, grp);
  }
  gear(x, y, r, n, fill, stroke, hub = '#5A4632', grp = 'f') {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a0 = Math.PI * i / n, rr = i % 2 === 0 ? r : r * 0.8;
      for (const da of [-0.32, 0.32]) { const a = a0 + da * Math.PI / n; pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a) * 0.92]); }
    }
    this.poly(pts, fill, stroke, 1.8, grp);
    this.circle(x, y, r * 0.55, 'none', stroke, 1.5, grp);
    this.circle(x, y, r * 0.18, hub, stroke, 1.2, grp);
  }
  // Gleis über Bodenpunkte: Schwellen und zwei Schienen
  rail(gpts, z = 8) {
    for (let k = 0; k + 1 < gpts.length; k++) {
      const [ax, ay] = gpts[k], [bx, by] = gpts[k + 1], L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux;
      const n = Math.max(1, Math.trunc(L / 0.14));
      for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; this.line([this.P(x + nx * 0.11, y + ny * 0.11, z), this.P(x - nx * 0.11, y - ny * 0.11, z)], '#8E6237', 3); }
    }
    for (const o of [0.065, -0.065]) {
      const pts = [];
      for (let i = 0; i < gpts.length; i++) {
        let x, y, bx, by;
        if (i < gpts.length - 1) { [x, y] = gpts[i]; [bx, by] = gpts[i + 1]; }
        else { [bx, by] = gpts[i]; [x, y] = gpts[i - 1]; x = 2 * gpts[i][0] - x; y = 2 * gpts[i][1] - y; }
        const L = Math.hypot(bx - x, by - y) || 1, nx = -(by - y) / L, ny = (bx - x) / L, [px, py] = gpts[i];
        pts.push(this.P(px + nx * o, py + ny * o, z));
      }
      this.line(pts, '#4A4A48', 2.2);
    }
  }
  plinth() { this.box(0.05, 0.05, 2.95, 2.95, 0, 8, ...SOCKEL); }

  svg() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.W} ${this.H}" width="${this.W}" height="${this.H}">\n`
      + `<g id="flaechen">\n${this.f.join('\n')}\n</g>\n<g id="kontur">\n${this.k.join('\n')}\n</g>\n</svg>\n`;
  }
}

// Farbfamilien [[Deckel/Oberseite, linke Wand, rechte Wand], Kontur]
export const STONE = [['#ECE6D8', '#D3CAB7', '#B8AE96'], '#6E6656'];
export const SOCKEL = [['#CFC6B0', '#B3A88F', '#968A70'], '#5E574A'];
export const PUR = [['#E9E3FC', '#BDB1F0', '#9184D8'], '#4B4190'];
export const COR = [['#FCE6DC', '#F2B9A3', '#DA8769'], '#8F4A33'];
export const TEA = [['#DCF3EA', '#A3DCC5', '#6FBFA3'], '#2F6E5A'];
export const WOOD = [['#F0D29E', '#DDAE6E', '#B5844A'], '#6E4A22'];
export const DARKWOOD = [['#B98A5A', '#8E6237', '#6B4626'], '#3E2914'];
export const GREY = [['#F1F2F4', '#D5D8DE', '#B4B9C3'], '#5B6170'];
export const WHITE = [['#FFFFFF', '#F1EEE6', '#D9D3C4'], '#6E6656'];
export const ROOF_PUR = [['#8A7DD4', '#6E61C0', '#544AA3'], '#3C3380'];
export const ROOF_COR = [['#D9785A', '#C0603F', '#9E4A2F'], '#6B2E1C'];
export const ROOF_TEA = [['#4FA68A', '#3C8C72', '#2D6F59'], '#1F4E3F'];
export const GLASS = '#DDEFF6';
export const LIGHT = '#FFF3C4';
export const RED = '#E0533F', YEL = '#F2C14E', BLUE = '#5B8FB8', GREEN = '#6DBA5A';
export const INKD = '#3A342C';

// Skizzenfassung: Füllungen nach Helligkeit auf vier Papier-/Graphittöne, helle Konturen bleiben hell, sonst Graphit
export const PAPIER = ['#F7F0DE', '#E8DEC6', '#D2C5A8', '#AE9F82'];
export const GRAPHIT = '#4A453C';
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); return 0.3 * r + 0.59 * g + 0.11 * b; };
export function skizze(svg) {
  return svg
    .replace(/fill="(#[0-9A-Fa-f]{6})"/g, (_, c) => { const l = lum(c); return `fill="${l > 0.82 ? PAPIER[0] : l > 0.66 ? PAPIER[1] : l > 0.45 ? PAPIER[2] : PAPIER[3]}"`; })
    .replace(/stroke="(#[0-9A-Fa-f]{6})"/g, (_, c) => `stroke="${lum(c) > 0.7 ? PAPIER[0] : GRAPHIT}"`);
}
