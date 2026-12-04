// Dekor der Karte als Vektor: Bäume, Büsche, Blumen, Gras, Steine, Pilz, Seerosen, Felsen im Meer, Schiff, Ruderboot,
// Tentakel, Wanderer. Anker unten mittig wie bei Häusern und Wahrzeichen.
import { f1 } from './lib.mjs';

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">\n`
  + `<g id="flaechen">\n${body}\n</g>\n<g id="kontur"/>\n</svg>\n`;
const P = (pts) => pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' ');
const poly = (pts, fill, stroke = 'none', sw = 1.6) => `<polygon points="${P(pts)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const circ = (x, y, r, fill, stroke = 'none', sw = 1.6) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const ell = (x, y, rx, ry, fill, stroke = 'none', sw = 1.6) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const path = (d, fill, stroke = 'none', sw = 1.6, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
// Vereinigung von Kreisen mit gemeinsamer Außenkontur: erst alle mit dicker Kontur, dann alle Füllungen darüber
const blob = (circles, fill, stroke, sw = 3.2) => circles.map(([x, y, r]) => circ(x, y, r, stroke, stroke, sw)).join('') + circles.map(([x, y, r]) => circ(x, y, r, fill)).join('');
const rad = (d) => d * Math.PI / 180;

const TRUNK = ['#8A5A33', '#5A3A1E'];

// --- Nadelbäume: zwei Formen, zwei Farbstellungen ---
function nadel(light, dark, line, schlank = false) {
  const k = schlank ? 0.8 : 1.0;
  let s = poly([[17.5, 54], [22.5, 54], [22.5, 65], [17.5, 65]], TRUNK[0], TRUNK[1], 1.4);
  for (let [top, bot, hw] of [[30, 58, 18], [17, 44, 14], [3, 30, 10]]) {
    hw *= k;
    s += poly([[20, top], [20 + hw, bot], [20, bot - 2], [20 - hw, bot]], light, line);
    s += poly([[20, top + 1], [20 + hw - 1, bot - 0.5], [20, bot - 2.5]], dark);
  }
  return svg(40, 66, s);
}

// --- Laubbäume ---
function laub(light, mid, dark, line, breit = false) {
  const [w, h] = breit ? [64, 60] : [52, 62], cx = w / 2;
  let s = poly([[cx - 3, 40], [cx + 3, 40], [cx + 3.5, h - 1], [cx - 3.5, h - 1]], TRUNK[0], TRUNK[1], 1.4);
  const cs = breit
    ? [[cx - 16, 30, 11], [cx + 16, 30, 11], [cx - 7, 20, 13], [cx + 8, 19, 13], [cx, 32, 13]]
    : [[cx - 11, 29, 11], [cx + 11, 29, 11], [cx - 5, 17, 12], [cx + 6, 16, 11], [cx, 30, 12]];
  s += blob(cs, mid, line);
  s += circ(cx + 9, 32, 9, dark) + circ(cx + 14, 25, 6, dark);
  s += circ(cx - 7, 15, 6, light) + circ(cx - 12, 24, 4.5, light);
  return svg(w, h, s);
}

// --- Büsche ---
function busch(light, mid, dark, line, beeren = false) {
  let s = blob([[12, 19, 9], [28, 19, 9], [20, 13, 10]], mid, line);
  s += circ(27, 21, 6, dark) + circ(15, 11, 4, light);
  if (beeren) for (const [x, y] of [[11, 18], [19, 9], [24, 15], [30, 20], [15, 23], [22, 22]]) s += circ(x, y, 1.8, '#D8433A', '#8E2420', 0.8);
  return svg(40, 30, s);
}

// --- Blumenwiese, Gras, Steine, Pilz ---
function wiese(farben) {
  let s = ell(26, 14, 24, 9, '#8FC46A', '#5E9A44', 1.2);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = 4 + (i * 7 % 15);
    const x = 26 + Math.cos(a) * r * 1.3, y = 14 + Math.sin(a) * r * 0.45;
    s += path(`M${f1(x)},${f1(y + 3)} L${f1(x)},${f1(y)}`, 'none', '#4E8A3A', 1);
    s += circ(x, y - 0.5, 2, farben[i % farben.length], '#7A5A2A', 0.5);
  }
  return svg(52, 24, s);
}

function gras() {
  let s = '';
  for (const [x, l, b] of [[8, 18, -3], [13, 24, 1], [18, 20, 4], [22, 26, -2], [26, 17, 3]]) {
    s += path(`M${x},28 Q${f1(x + b * 0.5)},${f1(28 - l * 0.6)} ${f1(x + b)},${28 - l}`, 'none', '#3F7A3A', 3.2);
    s += path(`M${x},28 Q${f1(x + b * 0.5)},${f1(28 - l * 0.6)} ${f1(x + b)},${28 - l}`, 'none', '#7CB85E', 1.6);
  }
  return svg(32, 30, s);
}

function steine() {
  let s = poly([[4, 20], [8, 9], [17, 6], [24, 12], [25, 20]], '#A49C92', '#5E5850', 1.5);
  s += poly([[8, 9], [17, 6], [16, 13], [10, 15]], '#C9C2B8');
  s += poly([[24, 20], [27, 15], [34, 15], [37, 20]], '#968E84', '#5E5850', 1.4);
  return svg(40, 22, s);
}

function pilz() {
  let s = path('M8,22 L9,14 L13,14 L14,22 Z', '#F4EBDD', '#8C7B66', 1.2);
  s += path('M2,15 Q11,0 20,15 Z', '#D8433A', '#8E2420', 1.4);
  s += circ(8, 9, 1.6, '#FFFFFF') + circ(13, 7, 1.3, '#FFFFFF') + circ(15, 11, 1.2, '#FFFFFF');
  return svg(22, 23, s);
}

// --- Seerosen ---
function seerose(bluete, klein = false) {
  const k = klein ? 0.85 : 1.0, rx = 23 * k, ry = 10 * k;
  // Blatt mit Kerbe: Ellipse als Pfad, Kerbe zur Mitte
  const pts = [];
  for (let i = 0; i < 41; i++) { const a = rad(30 + i * 300 / 40); pts.push([26 + rx * Math.cos(a), 13 + ry * Math.sin(a)]); }
  pts.push([26, 13]);
  let s = poly(pts, '#7DBE5E', '#3F7A3A', 1.4);
  s += path(`M26,13 L${f1(26 - rx * 0.7)},13 M26,13 L${f1(26 - rx * 0.4)},${f1(13 + ry * 0.8)} M26,13 L${f1(26 + rx * 0.3)},${f1(13 + ry * 0.85)} M26,13 L${f1(26 - rx * 0.3)},${f1(13 - ry * 0.8)}`, 'none', '#5E9C48', 1);
  if (bluete) {
    for (let a = 0; a < 360; a += 45) { const r = rad(a); s += ell(28 + 4 * Math.cos(r), 9 + 2 * Math.sin(r), 3.4, 2.2, '#F2A7C3', '#B8577E', 0.9); }
    s += ell(28, 7, 3.2, 3.6, '#F7C4D7', '#B8577E', 0.9) + circ(28, 8, 1.6, '#F4D03F');
  }
  return svg(52, 24, s);
}

// --- Felsen im Meer ---
function fels(gross) {
  const [w, h] = gross ? [60, 48] : [44, 32], k = gross ? 1 : 0.68;
  let s = ell(w / 2, h - 7, 27 * k, 6 * k, '#F4FAFC', '#BFDDEA', 1.2);
  const pts = [[w / 2 - 22 * k, h - 7], [w / 2 - 15 * k, h - 26 * k], [w / 2 - 2 * k, h - 38 * k], [w / 2 + 12 * k, h - 30 * k], [w / 2 + 22 * k, h - 9]];
  s += poly(pts, '#6E6862', '#3E3934', 1.6);
  s += poly([pts[1], pts[2], [w / 2 + 1 * k, h - 20 * k], [w / 2 - 12 * k, h - 13 * k]], '#8E8780');
  s += poly([pts[2], pts[3], pts[4], [w / 2 + 2 * k, h - 9]], '#57524C');
  s += path(`M${f1(w / 2 - 24 * k)},${f1(h - 5)} q4,-3 8,0 t8,0 M${f1(w / 2 + 8 * k)},${f1(h - 4)} q4,-3 8,0 t8,0`, 'none', '#FFFFFF', 1.4);
  return svg(w, h, s);
}

// --- Segelschiff (Blick schräg von vorn rechts; gespiegelt für die Gegenrichtung) ---
function schiff() {
  let s = path('M6,70 q20,6 46,0', 'none', '#FFFFFF', 1.6, ' opacity=".9"');
  s += path('M4,56 L56,50 L50,66 Q30,74 12,68 Z', '#9A6236', '#5A3A1E', 1.8);
  s += path('M4,56 L56,50 L55,54 L5,60 Z', '#C08452', '#5A3A1E', 1.2);
  for (const x of [16, 26, 36, 46]) s += circ(x, 61 - (x - 16) * 0.1, 1.6, '#3E2914');
  s += path('M22,57 L22,8 M40,55 L40,14', 'none', '#5A3A1E', 2.2);
  s += path('M23,12 Q34,20 23,30 Z', '#F4ECD8', '#A89878', 1.3);
  s += path('M23,32 Q37,40 23,52 Z', '#F4ECD8', '#A89878', 1.3);
  s += path('M41,18 Q51,25 41,33 Z', '#EDE3CB', '#A89878', 1.3);
  s += path('M41,35 Q53,43 41,52 Z', '#EDE3CB', '#A89878', 1.3);
  s += path('M22,8 L31,10 L22,13 Z', '#D8433A', '#8E2420', 0.9);
  return svg(62, 76, s);
}

// --- Ruderboot ---
function ruderboot() {
  let s = ell(26, 22, 23, 5, '#E8F3F6', 'none');
  s += path('M3,16 Q26,4 49,14 Q46,24 26,26 Q8,25 3,16 Z', '#A86B3C', '#5A3A1E', 1.6);
  s += path('M8,16 Q26,8 44,14 Q41,20 26,21 Q12,21 8,16 Z', '#7A4B26');
  s += path('M20,10 L24,22 M31,9 L34,21', 'none', '#C08452', 2);
  s += path('M38,16 L52,24', 'none', '#6E4A22', 2) + ell(52, 24, 3, 1.6, '#8E6237', '#5A3A1E', 0.8);
  return svg(56, 28, s);
}

// --- Tentakel ---
function tentakel() {
  let s = ell(22, 40, 18, 5, '#D9ECF2', '#9CC6D6', 1.4);
  s += path('M14,40 C10,28 18,22 22,16 C26,10 22,4 16,6', 'none', '#2E6B4A', 9);
  s += path('M14,40 C10,28 18,22 22,16 C26,10 22,4 16,6', 'none', '#5BAE7A', 6);
  s += path('M16,38 C13,29 19,24 23,18', 'none', '#A8D9B0', 2);
  s += circ(15.5, 7, 1.8, '#FFFFFF', '#1E3F28', 0.8) + circ(15.8, 7.2, 0.8, '#1E3F28');
  s += path('M8,41 q4,-2 8,0 M26,42 q4,-2 8,0', 'none', '#FFFFFF', 1.2);
  return svg(44, 46, s);
}

// --- Wanderer mit Rucksack ---
function wanderer() {
  let s = ell(9, 31, 6, 1.6, '#000000', 'none').replace('fill="#000000"', 'fill="#000000" opacity=".15"');
  s += path('M7,22 L6,30 M11,22 L12,30', 'none', '#4A3A2A', 2.2);
  s += path('M5,12 L13,12 L13,23 L5,23 Z', '#C05A3A', '#6B2E1C', 1.2);
  s += path('M12,13 L16,13 L16,21 L12,21 Z', '#6B7F4A', '#3E4A2A', 1.1);
  s += circ(9, 8, 3.6, '#F0C8A0', '#8C6446', 1) + path('M5.5,7 Q9,2 12.5,7 Z', '#5A3A1E');
  return svg(18, 33, s);
}

export function symbole() {
  const out = {
    'tanne-dunkel': nadel('#3E7A4A', '#2B5A37', '#1E3F28'),
    'tanne': nadel('#4E8C55', '#36693F', '#244A2C', true),
    'fichte-blau': nadel('#5E9C9A', '#3F7775', '#2A5250'),
    'fichte-hell': nadel('#86BDB5', '#5E9C95', '#3C6B66', true),
    'laub-hell': laub('#B5DD7A', '#86C24F', '#5E9A36', '#3C6B22'),
    'laub': laub('#8CC274', '#5E9C4E', '#457A39', '#2C5426'),
    'laub-breit': laub('#5E9A62', '#3E7445', '#2C5632', '#1C3A21', true),
    'busch': busch('#7CC060', '#4F9A42', '#3A7A33', '#265222'),
    'busch-beeren': busch('#6FAE58', '#3F8A3D', '#2F6B2F', '#1E4A20', true),
    'busch-dunkel': busch('#6A9F6A', '#3F7A47', '#2C5C35', '#1C3F24'),
    'blumen-gelb': wiese(['#F4D03F', '#FFFFFF', '#F4D03F', '#E98BB0']),
    'blumen-rosa': wiese(['#E98BB0', '#FFFFFF', '#C77DDB', '#F4D03F']),
    'gras': gras(),
    'steine': steine(),
    'pilz': pilz(),
    'seerose': seerose(false),
    'seerose-klein': seerose(false, true),
    'seerose-bluete': seerose(true),
    'seerose-bluete-klein': seerose(true, true),
    'fels': fels(true),
    'fels-klein': fels(false),
    'schiff': schiff(),
    'ruderboot': ruderboot(),
    'tentakel': tentakel(),
    'wanderer': wanderer(),
  };
  return Object.entries(out).map(([name, svg]) => ({ name, svg, ref: `dekor/${name}.svg` }));
}
