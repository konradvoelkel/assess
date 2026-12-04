// Zeichnet die Vorschaubilder für Open Graph (1200×630): eines für die Seite, eines je Kurs und Sprache, und je Kurs
// und Sprache eines für die Karte der Inhalte (Ausschnitt der Inselwelt aus tools/insel-vorschau.mjs, ganz ausgemalt).
//
//   node tools/vorschaubild.mjs           schreibt web/og/*.png (braucht inkscape und die Schrift Inter)
//   node tools/vorschaubild.mjs --check   zeichnet in ein Temp-Verzeichnis und vergleicht byteweise
//
// Generiert, nie gemalt (PLAYBOOK §3.10, §3.13): Logo aus web/logo.svg, Farben aus der Palette in
// web/style.css (Ton aus course.yml), Texte aus web/i18n.js. Das PNG wird eingecheckt, damit der Bau
// kein inkscape braucht. Die Adresse steht bewusst nicht im Bild: es übersteht einen Umzug.
//
// Gewichte nur in Hunderterschritten: Inter liegt als einzelne Schnitte vor, 650 fiel auf Regular
// zurück. Inkscape kann kein oklch(), darum rechnet oklchHex() um. Jede Textzeile wird nach dem Zeichnen mit
// `inkscape --query-all` vermessen; ragt eine über die Spalte, bricht das Werkzeug ab, statt ein Bild
// mit abgeschnittenem Text zu schreiben. Fehlt Inter, ebenfalls Abbruch: fontconfig fiele sonst still
// auf eine andere Schrift zurück und die Messung gälte für ein anderes Bild.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { parse } from 'yaml';
import { t } from '../web/i18n.js';
import { loadCourse, validate } from './course.mjs';
import { inselSzene } from './insel-vorschau.mjs';

const root = join(import.meta.dirname, '..');
const W = 1200, H = 630;
const COL_X = 470, COL_RIGHT = 1120;   // Textspalte rechts vom Logo
const FONT = 'Inter';

export function oklchHex(L, C, h) {
  const hr = (h * Math.PI) / 180;
  const a = C * Math.cos(hr), b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const enc = (x) => {
    const v = Math.min(1, Math.max(0, x));
    return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
  };
  return '#' + lin.map((x) => enc(x).toString(16).padStart(2, '0')).join('');
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Das Logo ohne <style>: die Klassen werden zu festen Farben der hellen Fassung.
function logoGroup(x, y, height) {
  const svg = readFileSync(join(root, 'web', 'logo.svg'), 'utf8');
  // Nur die Regeln vor @media: dahinter steht die dunkle Fassung, und die letzte Regel gewönne.
  const light = svg.slice(0, svg.indexOf('@media'));
  const fills = Object.fromEntries([...light.matchAll(/\.(\w+)\s*\{\s*fill:\s*(#[0-9a-f]{3,6});\s*\}/gi)].map((m) => [m[1], m[2]]));
  const [vx, vy, vw, vh] = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const inner = svg.replace(/^[\s\S]*?<\/style>/, '').replace(/<\/svg>\s*$/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/class="(\w+)"/g, (_, c) => { if (!fills[c]) throw new Error(`logo.svg: Klasse ${c} ohne Farbe`); return `fill="${fills[c]}"`; });
  const k = height / vh;
  return { svg: `<g id="logo" transform="translate(${x} ${y}) scale(${k}) translate(${-vx} ${-vy})">${inner}</g>`, width: vw * k };
}

// Zeilenumbruch nach Zeichenzahl; ob die Zeile wirklich passt, sagt erst die Messung.
function wrap(text, maxChars) {
  const lines = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last && (last + ' ' + word).length <= maxChars) lines[lines.length - 1] = last + ' ' + word;
    else lines.push(word);
  }
  return lines;
}

function cardSvg({ hue, eyebrow, title, line }, chars, sizes) {
  const c = {
    bg: oklchHex(0.95, 0.03, hue), brand: oklchHex(0.52, 0.12, hue), ink: oklchHex(0.25, 0.02, hue),
    muted: oklchHex(0.45, 0.02, hue), apricot: oklchHex(0.74, 0.13, 52),
  };
  const blocks = [
    { id: 'e', text: eyebrow, size: sizes.e, weight: 600, fill: c.brand, gap: 22, max: chars.e },
    { id: 't', text: title, size: sizes.t, weight: 700, fill: c.ink, gap: 26, max: chars.t },
    { id: 'l', text: line, size: sizes.l, weight: 400, fill: c.muted, gap: 0, max: chars.l },
  ].map((b) => ({ ...b, lines: wrap(b.text, b.max), lh: Math.round(b.size * 1.18) }));
  const height = blocks.reduce((s, b) => s + b.lines.length * b.lh + b.gap, 0);
  let y = Math.round((H - 24 - height) / 2);
  let text = '';
  const zeilen = {};
  for (const b of blocks) {
    b.lines.forEach((ln, i) => {
      zeilen[`${b.id}${i}`] = ln;
      y += b.lh;
      text += `<text id="${b.id}${i}" x="${COL_X}" y="${y - Math.round(b.lh * 0.24)}" style="font-family:${FONT};font-size:${b.size}px;font-weight:${b.weight}" fill="${b.fill}">${esc(ln)}</text>`;
    });
    y += b.gap;
  }
  const logo = logoGroup(80, 150, 300);
  return [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
    + `<rect width="${W}" height="${H}" fill="${c.bg}"/>`
    + `<rect x="0" y="${H - 24}" width="${W}" height="24" fill="${c.apricot}"/>`
    + logo.svg + text + '</svg>', zeilen ];
}

function inkscape(args) {
  return execFileSync('inkscape', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

// Zeichnet ein Bild; wird eine Zeile zu breit, bricht der Block enger um und es geht von vorn los. Ist die
// zu breite Zeile ein einzelnes Wort („Assessment-Center“), hilft Umbrechen nicht: dann wird die Schrift
// dieses Blocks kleiner, bis zu einer Untergrenze.
export function render(card, png, dir) {
  if (card.art === 'insel') return renderInsel(card, png, dir);
  const chars = { e: 40, t: 18, l: 34 };
  const sizes = { e: 34, t: 68, l: 32 };
  const minSize = { e: 28, t: 52, l: 26 };
  for (let attempt = 0; attempt < 16; attempt++) {
    const svgPath = join(dir, 'karte.svg');
    const [svg, zeilen] = cardSvg(card, chars, sizes);
    writeFileSync(svgPath, svg);
    const boxes = inkscape(['--query-all', svgPath]).trim().split('\n').map((l) => l.split(','));
    const zuBreit = boxes.filter(([id, x, , w]) => /^[etl]\d+$/.test(id) && Number(x) + Number(w) > COL_RIGHT);
    if (!zuBreit.length) {
      const low = Math.max(...boxes.filter(([id]) => /^[etl]\d+$/.test(id)).map(([, , y, , h]) => Number(y) + Number(h)));
      if (low > H - 24 - 10) throw new Error(`${png}: Text reicht bis y=${low}, in den Balken`);
      inkscape([svgPath, '--export-type=png', `--export-filename=${png}`, `--export-width=${W}`, `--export-height=${H}`, '--export-background-opacity=1']);
      return;
    }
    for (const [id] of zuBreit) {
      const k = id[0];
      if (!zeilen[id].includes(' ') && sizes[k] - 4 >= minSize[k]) sizes[k] -= 4;
      else if (!zeilen[id].includes(' ')) throw new Error(`${png}: „${zeilen[id]}“ passt auch in ${sizes[k]} px nicht in die Spalte`);
      else chars[k] -= 2;
    }
  }
  throw new Error(`${png}: Text passt nicht in die Spalte`);
}

// Karte der Inhalte: Ausschnitt der Inselwelt (Zielinseln rechts), oben links eine Tafel wie auf der Seite mit
// Überschrift, Kurstitel und einer Zeile. Die Szene hängt nur an Kurs und Sprache; sie wird je Lauf einmal gerechnet.
const INSEL = { ziel: ['neuron-netz', 'training'], bereich: [440, 10, 1190, 600], tafel: { x: 40, y: 40, w: 430, pad: 26 } };
const szenen = new Map();
function szene(kurs, lang) {
  const key = `${kurs}|${lang}`;
  if (!szenen.has(key)) {
    const loaded = loadCourse(join(root, 'courses', kurs)), res = validate(loaded);
    szenen.set(key, inselSzene({ loaded, res, lang, ziel: INSEL.ziel, breite: W, hoehe: H, bereich: INSEL.bereich }));
  }
  return szenen.get(key);
}
function inselSvg(card, chars, sizes) {
  const { hue } = card, sz = szene(card.kurs, card.lang), T = INSEL.tafel;
  const c = { brand: oklchHex(0.52, 0.12, hue), ink: oklchHex(0.25, 0.02, hue), muted: oklchHex(0.45, 0.02, hue), apricot: oklchHex(0.74, 0.13, 52) };
  const blocks = [
    { id: 'e', text: card.eyebrow, size: sizes.e, weight: 700, fill: c.brand, gap: 12, max: chars.e },
    { id: 't', text: card.title, size: sizes.t, weight: 800, fill: c.ink, gap: 14, max: chars.t },
    { id: 'l', text: card.line, size: sizes.l, weight: 500, fill: c.muted, gap: 0, max: chars.l },
  ].map((b) => ({ ...b, lines: wrap(b.text, b.max), lh: Math.round(b.size * 1.2) }));
  let y = T.y + T.pad - 4, text = '';
  const zeilen = {};
  for (const b of blocks) {
    b.lines.forEach((ln, i) => {
      zeilen[`${b.id}${i}`] = ln;
      y += b.lh;
      text += `<text id="${b.id}${i}" x="${T.x + T.pad}" y="${y - Math.round(b.lh * 0.24)}" style="font-family:${FONT};font-size:${b.size}px;font-weight:${b.weight}" fill="${b.fill}">${esc(ln)}</text>`;
    });
    y += b.gap;
  }
  const th = y - T.y + T.pad - 6;
  // Tafel wie .info auf der Seite: Planke mit aprikot Unterkante
  const tafel = `<rect x="${T.x}" y="${T.y + 5}" width="${T.w}" height="${th}" rx="18" fill="${c.apricot}"/>`
    + `<rect x="${T.x}" y="${T.y}" width="${T.w}" height="${th}" rx="18" fill="#FBF6E8" stroke="${c.brand}" stroke-width="2.5"/>`;
  return [`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
    + `<defs>${sz.defs}</defs>${sz.svg}${tafel}${text}`
    + `<rect x="0" y="${H - 24}" width="${W}" height="24" fill="${c.apricot}"/></svg>`, zeilen, T.x + T.w - T.pad + 4];
}
function renderInsel(card, png, dir) {
  const chars = { e: 30, t: 22, l: 40 }, sizes = { e: 26, t: 44, l: 20 };
  for (let attempt = 0; attempt < 16; attempt++) {
    const svgPath = join(dir, 'insel.svg');
    const [svg, zeilen, rechts] = inselSvg(card, chars, sizes);
    writeFileSync(svgPath, svg);
    const boxes = inkscape(['--query-all', svgPath]).trim().split('\n').map((l) => l.split(','));
    const zuBreit = boxes.filter(([id, x, , w]) => /^[etl]\d+$/.test(id) && Number(x) + Number(w) > rechts);
    if (!zuBreit.length) {
      inkscape([svgPath, '--export-type=png', `--export-filename=${png}`, `--export-width=${W}`, `--export-height=${H}`, '--export-background-opacity=1']);
      return;
    }
    for (const [id] of zuBreit) {
      const k = id[0];
      if (!zeilen[id].includes(' ')) throw new Error(`${png}: „${zeilen[id]}“ passt nicht in die Tafel`);
      chars[k] -= 2;
    }
  }
  throw new Error(`${png}: Text passt nicht in die Tafel`);
}

// Was in ein Bild eingeht, ohne das Bild selbst: Texte, Ton, Logo. Steht als web/og/karten.json neben
// den PNG; test/og.test.mjs vergleicht es mit dem aktuellen Stand, ohne inkscape zu brauchen. So fällt ein
// geänderter Text auf, dessen Bild nicht neu gezeichnet wurde (der Alternativtext sagte sonst etwas
// anderes als das Bild).
export function eingaben() {
  const logo = createHash('sha256').update(readFileSync(join(root, 'web', 'logo.svg'))).digest('hex').slice(0, 16);
  const szeneHash = (c) => createHash('sha256').update(JSON.stringify([INSEL, szene(c.kurs, c.lang)])).digest('hex').slice(0, 16);
  return Object.fromEntries(cards().map((c) => [c.file, c.art === 'insel'
    ? { hue: c.hue, eyebrow: c.eyebrow, title: c.title, line: c.line, szene: szeneHash(c) }
    : { hue: c.hue, eyebrow: c.eyebrow, title: c.title, line: c.line, logo }]));
}

export function cards() {
  const list = [];
  const courses = readdirSync(join(root, 'courses')).sort();
  const first = parse(readFileSync(join(root, 'courses', courses[0], 'course.yml'), 'utf8'));
  // Die Seite selbst ist deutsch und trägt den Ton des ersten Kurses (wie Logo und Startseite).
  list.push({ file: 'site.de.png', hue: first.hue, eyebrow: t('de', 'ogEyebrow'), title: t('de', 'ogSiteTitle'), line: t('de', 'ogSiteLine'), lang: 'de' });
  for (const name of courses) {
    const course = parse(readFileSync(join(root, 'courses', name, 'course.yml'), 'utf8'));
    for (const lang of course.languages) {
      list.push({ file: `${name}.${lang}.png`, hue: course.hue, eyebrow: t(lang, 'ogEyebrow'), title: course[lang].title, line: t(lang, 'ogCourseLine'), lang });
      if (course.karte) list.push({ file: `${name}-karte.${lang}.png`, art: 'insel', kurs: name, hue: course.hue, eyebrow: t(lang, 'mapHeading'), title: course[lang].title, line: t(lang, 'ogKarteLine'), lang });
    }
  }
  return list;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const check = process.argv.includes('--check');
  const font = execFileSync('fc-match', [FONT, '--format=%{family}'], { encoding: 'utf8' });
  if (!font.split(',').includes(FONT)) { console.error(`vorschaubild: Schrift ${FONT} fehlt (fc-match liefert ${font})`); process.exit(1); }
  const outDir = join(root, 'web', 'og');
  const tmp = mkdtempSync(join(tmpdir(), 'vorschaubild-'));
  let stale = 0;
  try {
    mkdirSync(outDir, { recursive: true });
    for (const card of cards()) {
      const png = join(tmp, card.file);
      render(card, png, tmp);
      const target = join(outDir, card.file);
      if (check) {
        if (!existsSync(target) || !readFileSync(target).equals(readFileSync(png))) { console.error(`vorschaubild: ${card.file} veraltet`); stale++; }
      } else {
        writeFileSync(target, readFileSync(png));
        console.log(`vorschaubild: web/og/${card.file}`);
      }
    }
    const json = JSON.stringify(eingaben(), null, 2) + '\n';
    const jsonPath = join(outDir, 'karten.json');
    if (check) { if (!existsSync(jsonPath) || readFileSync(jsonPath, 'utf8') !== json) { console.error('vorschaubild: karten.json veraltet'); stale++; } }
    else writeFileSync(jsonPath, json);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  if (stale) { console.error('vorschaubild: neu zeichnen mit node tools/vorschaubild.mjs'); process.exit(1); }
  if (check) console.log('vorschaubild: alle Bilder aktuell');
}
