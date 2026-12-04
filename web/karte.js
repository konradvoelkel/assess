// Karte der Inhalte (/<kurs>/karte/): verschieben, zoomen, ein Konzept auswählen. Die Lage aller
// Kästen steht schon im HTML (tools/build.mjs, karteBody); hier wird nur die Welt per transform bewegt.
// Keine Anfrage, kein Speicher: Die Daten der Infotafel stehen im Datenblock #karte-daten, die Auswahl
// steht nur im Anker der Adresse (#konzept), damit sich ein Link darauf teilen lässt.
//
// Fortschritt: Hat jemand im Chat „Auf diesem Gerät merken“ gewählt, liest die Karte dasselbe Protokoll
// (nur lesen, über fortschritt.js) und rechnet mit stand.js den Stand je Konzept wie die Auswertung im
// Chat. Was sitzt, wird zur Insel, Kanten zwischen zwei Inseln zu Brücken; der Rest liegt unter Wasser.

import { Fortschritt, today } from './fortschritt.js';
import { stand } from './stand.js';

const karte = document.getElementById('karte');
const info = document.getElementById('info');
const welt = document.getElementById('welt');
const daten = JSON.parse(document.getElementById('karte-daten').textContent);
document.documentElement.classList.add('js');

const W = Number(welt.dataset.w);
const H = Number(welt.dataset.h);
const MAX_Z = 2.5;
const FERN = 0.42; // darunter Kapitelnamen statt Konzepttexten
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
let z = 1;
let tx = 0;
let ty = 0;
let minZ = 0.05;

// Ab welchem Zoom ein Kapitelname in seinen Kasten passt (Schrift kw/7.5, mindestens 12 px am Schirm).
const namen = [...welt.querySelectorAll('.kname')].map((el) => ({ el, ab: 90 / Number(el.style.getPropertyValue('--kw')), an: null }));
const karten = new Map([...welt.querySelectorAll('.kk')].map((el) => [el.dataset.id, el]));
const kinder = new Map([...karten.keys()].map((id) => [id, []]));
for (const [id, k] of Object.entries(daten.konzepte)) for (const r of k.r) kinder.get(r)?.push(id);

const standName = { mastered: daten.stand.mastered, likely: daten.stand.likely, gap: daten.stand.mapGap, open: daten.stand.mapOpen };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// Inhalt einer Karte kopiert, ohne ihn als HTML neu zu parsen; die versteckte Standangabe bleibt zurück
// (die Infotafel nennt den Stand selbst).
const kopie = (el) => [...el.childNodes].filter((n) => !n.classList?.contains('sr-only')).map((n) => n.cloneNode(true));
// Lage der Karte im Fenster, gemessen nur beim Start und bei einer Größenänderung: Ein Messen je Zeiger-
// oder Radereignis erzwänge jedes Mal Stil und Layout.
let mass = karte.getBoundingClientRect();
const rect = () => mass;

// apply() rechnet sofort (andere Teile lesen tx, ty gleich danach), schreibt aber höchstens einmal je Frame.
// Beim Verschieben ändert sich nur die Transformation der Welt und die Lage der Wellen; --z, das alle
// Kapitelnamen und Kanten neu rechnen lässt, nur wenn sich der Zoom ändert.
let geplant = 0;
let gezeichnetZ = null;
function apply(sofort = false) {
  // Mindestens ein Viertel des Fensters bleibt Welt, damit sie nicht aus dem Blick rutscht.
  const r = rect();
  tx = clamp(tx, r.width * 0.25 - W * z, r.width * 0.75);
  ty = clamp(ty, r.height * 0.25 - H * z, r.height * 0.75);
  if (sofort) { cancelAnimationFrame(geplant); zeichne(); } else if (!geplant) geplant = requestAnimationFrame(zeichne);
}
function zeichne() {
  geplant = 0;
  welt.style.transform = `translate(${tx}px, ${ty}px) scale(${z})`;
  karte.style.backgroundPosition = `${tx}px ${ty}px, ${tx + 22}px ${ty + 13}px`; // Wellen ziehen mit
  if (z === gezeichnetZ) return;
  gezeichnetZ = z;
  karte.style.setProperty('--z', z);
  karte.classList.toggle('fern', z < FERN);
  if (z < FERN) for (const n of namen) if (n.an !== z >= n.ab) n.el.classList.toggle('lesbar', (n.an = z >= n.ab));
}

// Freie Fläche: ohne den Teil, den die Infotafel verdeckt (links am Desktop, unten am Handy).
function frei() {
  const r = rect();
  const f = { x: 0, y: 0, w: r.width, h: r.height };
  if (info.hidden) return f;
  const i = info.getBoundingClientRect();
  if (i.bottom >= r.bottom - 20 && i.top > r.top + r.height * 0.3) f.h = i.top - r.top;
  else { f.x = i.right - r.left; f.w = r.width - f.x; }
  return f;
}

function ziel(x, y, w, h, pad = 32, maxZ = 1.1) {
  const f = frei();
  const nz = clamp(Math.min((f.w - 2 * pad) / w, (f.h - 2 * pad) / h), minZ, maxZ);
  return { z: nz, tx: f.x + f.w / 2 - (x + w / 2) * nz, ty: f.y + f.h / 2 - (y + h / 2) * nz };
}

let flug = 0;
function fliege(to) {
  cancelAnimationFrame(flug);
  if (ruhig) { ({ z, tx, ty } = to); apply(true); return; }
  const from = { z, tx, ty };
  const t0 = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - t0) / 320);
    const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    z = from.z + (to.z - from.z) * e;
    tx = from.tx + (to.tx - from.tx) * e;
    ty = from.ty + (to.ty - from.ty) * e;
    apply(true); // schon im Frame
    if (t < 1) flug = requestAnimationFrame(step);
  };
  flug = requestAnimationFrame(step);
}

function messen() {
  const r = rect();
  minZ = Math.min(r.width / W, r.height / H) * 0.8;
}
function alles(sanft = true) {
  messen();
  const to = ziel(0, 0, W, H, 16, MAX_Z);
  if (sanft) fliege(to); else { ({ z, tx, ty } = to); apply(); }
}

function zoomUm(f, px, py) {
  cancelAnimationFrame(flug);
  const nz = clamp(z * f, minZ, MAX_Z);
  tx = px - ((px - tx) * nz) / z;
  ty = py - ((py - ty) * nz) / z;
  z = nz;
  apply();
}
const mitte = () => { const r = rect(); return [r.width / 2, r.height / 2]; };

// Lage einer Karte in Weltkoordinaten
const box = (el) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });

// Auswahl: Karte hervorheben, Voraussetzungen (lila) und Nachfolger (aprikot) mit Linien verbinden,
// Infotafel füllen.
const auswahl = document.getElementById('auswahl');
const NS = 'http://www.w3.org/2000/svg';
let gewaehlt = null;

function linie(a, b, cls) {
  const p = box(a);
  const q = box(b);
  let d;
  if (q.x > p.x + p.w + 16) {
    const x1 = p.x + p.w, y1 = p.y + p.h / 2, x2 = q.x, y2 = q.y + q.h / 2;
    const c = Math.max(40, (x2 - x1) / 2);
    d = `M${x1} ${y1} C${x1 + c} ${y1} ${x2 - c} ${y2} ${x2} ${y2}`;
  } else {
    const x1 = p.x + p.w / 2, y1 = q.y > p.y ? p.y + p.h : p.y, x2 = q.x + q.w / 2, y2 = q.y > p.y ? q.y : q.y + q.h;
    const c = Math.max(30, Math.abs(y2 - y1) / 2) * (q.y > p.y ? 1 : -1);
    d = `M${x1} ${y1} C${x1} ${y1 + c} ${x2} ${y2 - c} ${x2} ${y2}`;
  }
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', d);
  path.setAttribute('class', `sel-kante ${cls}`);
  auswahl.append(path);
}

function knopf(id) {
  const li = document.createElement('li');
  const b = document.createElement('button');
  b.type = 'button';
  b.append(...kopie(karten.get(id)));
  const k = daten.konzepte[id];
  if (k.c !== daten.konzepte[gewaehlt].c) {
    const s = document.createElement('small');
    s.textContent = ` · ${daten.kapitel[k.c].nr}`;
    b.append(s);
  }
  b.addEventListener('click', () => waehle(id, true, true));
  li.append(b);
  return li;
}

// Leere Liste: „keine“ als Text statt eines Strichs aus CSS, den ein Screenreader nicht sinnvoll liest.
function liste(elId, ids) {
  const ul = document.getElementById(elId);
  if (ids.length) { ul.replaceChildren(...ids.map(knopf)); return; }
  const li = document.createElement('li');
  li.className = 'leer';
  li.textContent = ul.dataset.leer;
  ul.replaceChildren(li);
}

function leeren() {
  for (const el of welt.querySelectorAll('.kk.an, .kk.vor, .kk.nach')) el.classList.remove('an', 'vor', 'nach');
  auswahl.replaceChildren();
  karte.classList.remove('auswahl');
}

// fokus: mit der Tastatur gewählt (oder in der Tafel, deren Knöpfe gleich ersetzt werden): Der Fokus geht
// auf den Titel der Tafel, sonst bliebe er auf einer Karte weit davor oder fiele auf die Seite.
function waehle(id, hin, fokus = false) {
  const el = karten.get(id);
  if (!el) return;
  leeren();
  gewaehlt = id;
  const k = daten.konzepte[id];
  el.classList.add('an');
  karte.classList.add('auswahl');
  for (const r of k.r) { karten.get(r).classList.add('vor'); linie(karten.get(r), el, 'vor'); }
  for (const c of kinder.get(id)) { karten.get(c).classList.add('nach'); linie(el, karten.get(c), 'nach'); }
  const kap = daten.kapitel[k.c];
  document.getElementById('info-kap').textContent = kap.t;
  const st = staende?.get(id);
  const zeile = document.getElementById('info-stand');
  zeile.hidden = !st;
  if (st) {
    zeile.dataset.stand = st.status;
    const name = standName[st.status];
    zeile.textContent = st.status === 'open' && !st.tested ? name : `${name} · ${st.tested ? daten.stand.tested : daten.stand.inferred}`;
  }
  const titel = document.getElementById('info-titel');
  titel.replaceChildren(...kopie(el));
  document.getElementById('info-sum').innerHTML = k.s;
  // Ohne Link (Werk ohne HTML-Fassung) statt des Knopfs die Fundstelle als Text.
  const skript = document.getElementById('info-skript');
  skript.hidden = !k.u;
  if (k.u) skript.href = k.u;
  const quelle = document.getElementById('info-quelle');
  quelle.hidden = !k.q;
  quelle.textContent = k.q ? `${daten.nachlesen}: ${k.q}` : '';
  const ueben = document.getElementById('info-ueben');
  ueben.hidden = !kap.u;
  if (kap.u) ueben.href = kap.u;
  liste('info-vor', k.r);
  liste('info-nach', kinder.get(id));
  info.hidden = false;
  if (fokus) titel.focus({ preventScroll: true });
  history.replaceState(null, '', `#${id}`);
  if (hin) {
    // Karte samt Nachbarn ins Bild, aber nicht weiter heraus, als man Text noch lesen kann.
    const bs = [el, ...k.r.map((r) => karten.get(r)), ...kinder.get(id).map((c) => karten.get(c))].map(box);
    const x0 = Math.min(...bs.map((b) => b.x)), y0 = Math.min(...bs.map((b) => b.y));
    const x1 = Math.max(...bs.map((b) => b.x + b.w)), y1 = Math.max(...bs.map((b) => b.y + b.h));
    const to = ziel(x0, y0, x1 - x0, y1 - y0, 60, 1);
    if (to.z < 0.5) Object.assign(to, ziel(...Object.values(box(el)), 60, 0.9));
    fliege(to);
  } else {
    // Angeklickt: nur verschieben, falls die Tafel die Karte jetzt verdeckt.
    const b = box(el);
    const f = frei();
    const sx = tx + b.x * z, sy = ty + b.y * z;
    if (sx < f.x || sy < f.y || sx + b.w * z > f.x + f.w || sy + b.h * z > f.y + f.h) fliege(ziel(b.x, b.y, b.w, b.h, 60, z));
  }
}

// Stand der Fokus in der Tafel, geht er zurück auf die gewählte Karte, statt mit der Tafel zu verschwinden.
function schliessen() {
  const zurueck = info.contains(document.activeElement) ? karten.get(gewaehlt) : null;
  leeren();
  gewaehlt = null;
  info.hidden = true;
  zurueck?.focus();
  history.replaceState(null, '', location.pathname + location.search);
}

// Ziehen, Kneifen, Mausrad
const zeiger = new Map();
let bewegt = false;
let start = null;
let letzt = null;

function paar() {
  const [a, b] = [...zeiger.values()];
  return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

karte.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  cancelAnimationFrame(flug);
  zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (zeiger.size === 1) { bewegt = false; start = { x: e.clientX, y: e.clientY }; }
  if (zeiger.size === 2) letzt = paar();
});
window.addEventListener('pointermove', (e) => {
  const p = zeiger.get(e.pointerId);
  if (!p) return;
  const r = rect();
  if (zeiger.size === 1) {
    if (!bewegt && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 5) return;
    if (!bewegt) { bewegt = true; karte.classList.add('zieht'); weg(); }
    tx += e.clientX - p.x;
    ty += e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    apply();
  } else if (zeiger.size === 2) {
    p.x = e.clientX;
    p.y = e.clientY;
    const n = paar();
    bewegt = true;
    tx += n.x - letzt.x;
    ty += n.y - letzt.y;
    zoomUm(n.d / letzt.d, n.x - r.left, n.y - r.top);
    letzt = n;
  }
});
const los = (e) => {
  zeiger.delete(e.pointerId);
  if (zeiger.size === 1) { const [q] = zeiger.values(); start = { ...q }; }
  if (!zeiger.size) karte.classList.remove('zieht');
};
window.addEventListener('pointerup', los);
window.addEventListener('pointercancel', los);
karte.addEventListener('dragstart', (e) => e.preventDefault());

karte.addEventListener('wheel', (e) => {
  e.preventDefault();
  weg();
  const r = rect();
  const f = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? r.height : 1;
  // Trackpad: Wischen mit seitlichem Anteil verschiebt; Kneifen (ctrlKey) und das Mausrad zoomen.
  if (!e.ctrlKey && e.deltaX) {
    cancelAnimationFrame(flug);
    tx -= e.deltaX * f;
    ty -= e.deltaY * f;
    apply();
    return;
  }
  const dy = e.deltaY * f;
  zoomUm(Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX - r.left, e.clientY - r.top);
}, { passive: false });

karte.addEventListener('dblclick', (e) => {
  if (e.target.closest('.kk')) return;
  const r = rect();
  if (!ruhig) {
    const px = e.clientX - r.left, py = e.clientY - r.top, nz = clamp(z * 2, minZ, MAX_Z);
    fliege({ z: nz, tx: px - ((px - tx) * nz) / z, ty: py - ((py - ty) * nz) / z });
  } else zoomUm(2, e.clientX - r.left, e.clientY - r.top);
});

// Klick: Karte wählen, Kapitelkopf ins Bild holen, Leere schließt die Tafel. Nach dem Ziehen zählt der
// Klick nicht.
karte.addEventListener('click', (e) => {
  weg();
  if (bewegt) { e.preventDefault(); bewegt = false; return; }
  const kk = e.target.closest('.kk');
  if (kk) {
    e.preventDefault();
    if (gewaehlt === kk.dataset.id) schliessen(); else waehle(kk.dataset.id, false, e.detail === 0);
    return;
  }
  const kap = e.target.closest('.kapitel h2')?.parentElement ?? (karte.classList.contains('fern') ? e.target.closest('.kap') : null);
  if (kap) {
    const c = daten.kapitel[kap.dataset.ch];
    fliege(ziel(c.x, c.y, c.w, c.h, 40, 1));
    return;
  }
  if (gewaehlt) schliessen();
});

document.getElementById('info-kap').addEventListener('click', () => {
  const c = daten.kapitel[daten.konzepte[gewaehlt].c];
  fliege(ziel(c.x, c.y, c.w, c.h, 40, 1));
});
document.getElementById('info-zu').addEventListener('click', schliessen);
document.getElementById('zoom-rein').addEventListener('click', () => zoomUm(1.5, ...mitte()));
document.getElementById('zoom-raus').addEventListener('click', () => zoomUm(1 / 1.5, ...mitte()));
document.getElementById('zoom-alles').addEventListener('click', () => alles());

// Tasten: Pfeile verschieben, + und − zoomen, 0 zeigt alles, Esc schließt die Tafel (auch aus ihr heraus).
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape' && gewaehlt) { e.preventDefault(); schliessen(); return; }
  if (e.target.closest('.info')) return;
  const schritt = 90;
  const k = { ArrowLeft: [schritt, 0], ArrowRight: [-schritt, 0], ArrowUp: [0, schritt], ArrowDown: [0, -schritt] }[e.key];
  if (k) { tx += k[0]; ty += k[1]; apply(); }
  else if (e.key === '+' || e.key === '=') zoomUm(1.5, ...mitte());
  else if (e.key === '-' || e.key === '_') zoomUm(1 / 1.5, ...mitte());
  else if (e.key === '0') alles();
  else return;
  e.preventDefault();
  weg();
});

// Mit Tab erreichte Karte ins Bild holen
karte.addEventListener('focusin', (e) => {
  const kk = e.target.closest('.kk');
  if (!kk || !kk.matches(':focus-visible')) return;
  karte.scrollLeft = 0;
  karte.scrollTop = 0;
  const b = box(kk);
  const f = frei(); // ohne die Infotafel, sonst landet die Karte unter ihr
  const sx = tx + b.x * z, sy = ty + b.y * z;
  if (z < 0.6 || sx < f.x || sy < f.y || sx + b.w * z > f.x + f.w || sy + b.h * z > f.y + f.h) fliege(ziel(b.x - 200, b.y - 120, b.w + 400, b.h + 240, 20, Math.max(z, 0.8)));
});

// Ansicht: Schön und Schnucklig sind die Inselwelt eine Ebene höher; das gewählte Konzept (Anker) geht mit
for (const a of document.querySelectorAll('#ansicht a[data-anker]')) a.addEventListener('click', () => { a.hash = location.hash; });

const hinweis = document.getElementById('hinweis');
let wegTimer = setTimeout(() => weg(), 9000);
function weg() { clearTimeout(wegTimer); hinweis.classList.add('weg'); }

window.addEventListener('resize', () => { mass = karte.getBoundingClientRect(); messen(); z = clamp(z, minZ, MAX_Z); apply(); });

// Fortschritt einzeichnen
let staende = null;
try { staende = stand(daten, new Fortschritt(daten.kurs).past, today()); } catch { staende = null; }
if (staende) {
  karte.classList.add('fortschritt');
  const zahl = { mastered: 0, likely: 0, gap: 0, open: 0 };
  // Der Stand steht nicht nur in der Farbe: Hilfsmittel lesen ihn als Teil des Kartennamens.
  for (const [id, st] of staende) {
    const el = karten.get(id);
    el.dataset.stand = st.status;
    const s = document.createElement('span');
    s.className = 'sr-only';
    s.textContent = ` (${standName[st.status]})`;
    el.append(s);
    zahl[st.status]++;
  }
  const land = (id) => ['mastered', 'likely'].includes(staende.get(id)?.status);
  for (const p of welt.querySelectorAll('.kk-kante')) {
    if (land(p.dataset.a) && land(p.dataset.b)) { p.classList.add('bruecke'); p.setAttribute('marker-end', 'url(#kk-bruecke)'); }
  }
  // In der Übersicht färbt sich jedes Kapitel nach seinem Anteil an Land (wahrscheinlich zählt halb).
  for (const kap of welt.querySelectorAll('.kap')) {
    const ids = [...staende.keys()].filter((id) => daten.konzepte[id].c === kap.dataset.ch);
    const land = ids.reduce((n, id) => n + ({ mastered: 1, likely: 0.5 }[staende.get(id).status] ?? 0), 0);
    kap.style.setProperty('--anteil', (land / ids.length).toFixed(2));
  }
  const legende = document.getElementById('legende');
  for (const li of legende.querySelectorAll('li')) li.querySelector('b').textContent = zahl[li.dataset.stand];
  legende.hidden = false;
}

alles(false);
let anker = '';
try { anker = decodeURIComponent(location.hash.slice(1)); } catch { /* kaputter Anker, z. B. #%E0 */ }
if (karten.has(anker)) waehle(anker, true);
