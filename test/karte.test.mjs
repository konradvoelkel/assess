// Wissenskarte, Phase 1 (DEVELOPMENT_PLAN §3.4): Daten in course.yml und ihr Check, Layout aus
// tools/karte-layout.mjs. Geprüft wird, was eine spätere Darstellung voraussetzt: gleiche Struktur gibt dieselbe Karte,
// nichts überlappt, jedes Kapitel ist übers Netz erreichbar, die Lage folgt der Buchreihenfolge, das Budget hält, und die
// Lage verschiebt sich nicht unbemerkt (Schnappschuss test/karte-lage.json; nach gewollter Änderung neu schreiben mit
// KARTE_LAGE_NEU=1 node --test test/karte.test.mjs und das Gesamtbild vorher/nachher vergleichen).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { brotliCompressSync } from 'node:zlib';
import { loadCourse, validate } from '../tools/course.mjs';
import { karteLayout, P } from '../tools/karte-layout.mjs';

const pfad = new URL('../courses/eidl', import.meta.url).pathname;
const loaded = loadCourse(pfad);
const res = validate(loaded);
const { course } = loaded;
const K = course.karte;
const inselTitel = new Map(K.kontinente.flatMap((k) => k.inseln.map((i) => [i.id, i.de.titel])));
const titel = { kapitel: (k) => k, insel: (id) => inselTitel.get(id), kontinent: (id) => K.kontinente.find((k) => k.id === id).de.titel };
const eingabe = () => ({ concepts: res.concepts.map((c) => ({ id: c.id, chapter: c.chapter, requires: c.requires })), chapters: course.chapters, karte: K, titel });
const lay = karteLayout(eingabe());
const inEll = (p, c, ra, rb) => ((p[0] - c[0]) / ra) ** 2 + ((p[1] - c[1]) / rb) ** 2 <= 1;
const ring = (c, ra, rb, n = 48) => Array.from({ length: n }, (_, j) => [c[0] + Math.cos(j * 2 * Math.PI / n) * ra, c[1] + Math.sin(j * 2 * Math.PI / n) * rb]);

test('Check: Kartendaten des echten Kurses sind gültig', () => {
  assert.deepEqual(res.errors.filter((e) => e.includes('karte')), []);
});

test('Check: fehlende Insel, doppeltes Kapitel, doppelte Kennung, falsche Richtung, fehlendes Motiv fallen auf', () => {
  const fehler = (aendern) => { const c = structuredClone(course); aendern(c.karte); return validate({ ...loaded, course: c }).errors.filter((e) => e.includes('karte')); };
  assert.ok(fehler((k) => { k.kontinente[0].inseln[0].kapitel.pop(); }).some((e) => e.includes('liegt auf keiner Insel')));
  assert.ok(fehler((k) => { k.kontinente[1].inseln[0].kapitel.push('mathe-grundlagen'); }).some((e) => e.includes('steht schon in Insel')));
  assert.ok(fehler((k) => { k.wahrzeichen['ds/numpy'].kennung = 'bibliothek'; }).some((e) => e.includes('kennung bibliothek auch bei')));
  assert.ok(fehler((k) => { k.kontinente[1].richtung = [60, 10]; }).some((e) => e.includes('richtung')));
  assert.ok(fehler((k) => { delete k.wahrzeichen.rnn.de; }).some((e) => e.includes('wahrzeichen.rnn')));
  assert.ok(fehler((k) => { k.kontinente[2].inseln[0].kapitel.push('gibt-es-nicht'); }).some((e) => e.includes('gibt-es-nicht')));
});

test('gleiche Struktur gibt dieselbe Karte', () => {
  assert.deepEqual(karteLayout(eingabe()), lay);
});

test('jedes Kapitel ist eine Stadt, jedes Konzept ein Haus, jede Stadt hat ein Wahrzeichen', () => {
  assert.deepEqual(lay.staedte.map((s) => s.k), course.chapters);
  assert.equal(lay.haeuser.length, res.concepts.length);
  for (const s of lay.staedte) assert.equal(s.wahrzeichen.name, K.wahrzeichen[s.k].kennung, s.k);
});

test('Stadtflächen überlappen nicht und liegen in ihrer Insel, Wahrzeichen in ihrer Stadt', () => {
  const insel = new Map(lay.inseln.map((i) => [i.id, i]));
  const r = (s) => ({ x0: s.at[0] - s.U / 2, x1: s.at[0] + s.U / 2, y0: s.at[1] - s.V / 2, y1: s.at[1] + s.V / 2 });
  for (let i = 0; i < lay.staedte.length; i++) for (let j = i + 1; j < lay.staedte.length; j++) {
    const a = r(lay.staedte[i]), b = r(lay.staedte[j]);
    assert.ok(a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0, `${lay.staedte[i].k} / ${lay.staedte[j].k}`);
  }
  for (const s of lay.staedte) {
    const I = insel.get(s.insel), q = r(s);
    for (const ecke of [[q.x0, q.y0], [q.x1, q.y0], [q.x0, q.y1], [q.x1, q.y1]]) assert.ok(inEll(ecke, I.at, I.ra, I.rb), `${s.k} ragt aus ${I.id}`);
    const [ax, ay] = s.wahrzeichen.at, seite = s.wahrzeichen.seite;
    assert.ok(ax <= q.x1 && ax - seite >= q.x0 && ay <= q.y1 && ay - seite >= q.y0, `Wahrzeichen von ${s.k} außerhalb`);
  }
});

test('Inseln überlappen nicht; Plätze für Wunder und Schatzinsel liegen frei im Meer', () => {
  const I = lay.inseln;
  for (let i = 0; i < I.length; i++) for (let j = i + 1; j < I.length; j++) {
    assert.ok(!ring(I[i].at, I[i].ra * 1.1, I[i].rb * 1.1).some((p) => inEll(p, I[j].at, I[j].ra * 1.1, I[j].rb * 1.1)), `${I[i].id} / ${I[j].id}`);
  }
  assert.deepEqual(lay.plaetze.map((p) => p.id).sort(), [...K.kontinente.map((k) => k.id), 'schatz'].sort());
  for (const w of lay.plaetze) for (const i of I) assert.ok(!inEll(w.at, i.at, i.saum[0] + w.r, i.saum[1] + w.r), `${w.id} im Saum von ${i.id}`);
});

test('Netz: alle Bahnhöfe erreichbar, jeder Anleger hat Gleis und Überfahrt', () => {
  const adj = new Map();
  for (const e of lay.netz.kanten) for (const [u, v] of [[e.a, e.b], [e.b, e.a]]) { if (!adj.has(u)) adj.set(u, []); adj.get(u).push(v); }
  const start = lay.staedte[0].bahnhof, seen = new Set([start]), st = [start];
  while (st.length) for (const v of adj.get(st.pop()) ?? []) if (!seen.has(v)) { seen.add(v); st.push(v); }
  for (const s of lay.staedte) { assert.ok(s.bahnhof, `${s.k} ohne Bahnhof`); assert.ok(seen.has(s.bahnhof), `${s.k} nicht erreichbar`); }
  for (const k of Object.keys(lay.netz.knoten).filter((k) => k.startsWith('an:'))) {
    const arten = new Set(lay.netz.kanten.filter((e) => e.a === k || e.b === k).map((e) => e.art));
    assert.ok((adj.get(k) ?? []).length >= 2, `${k} hängt in der Luft`);
    assert.ok(arten.has('gleis'), `${k} ohne Gleis`);
  }
});

test('Lage folgt der Buchreihenfolge: Inseln und Kontinente rücken in Leserichtung weiter', () => {
  const key = (at) => { const p = P(...at); return p[0] + p[1]; };
  const insel = new Map(lay.inseln.map((i) => [i.id, i]));
  for (const k of lay.kontinente) for (let n = 1; n < k.inseln.length; n++) assert.ok(key(insel.get(k.inseln[n]).at) > key(insel.get(k.inseln[n - 1]).at), `${k.id}: ${k.inseln[n]} vor ${k.inseln[n - 1]}`);
  const mitte = (k) => { const is = k.inseln.map((id) => insel.get(id)); return [is.reduce((a, i) => a + i.at[0], 0) / is.length, is.reduce((a, i) => a + i.at[1], 0) / is.length]; };
  for (let n = 1; n < lay.kontinente.length; n++) assert.ok(key(mitte(lay.kontinente[n])) > key(mitte(lay.kontinente[n - 1])), lay.kontinente[n].id);
  const h = lay.huelle, format = (h.x1 - h.x0) / (h.y1 - h.y0);
  assert.ok(format > 1.4 && format < 3, `Format ${format.toFixed(2)} : 1`);
});

test('Stadtschilder überlappen nicht', () => {
  const S = lay.staedte.map((s) => ({ k: s.k, ...s.schild }));
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    const a = S[i], b = S[j];
    assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.k} / ${b.k}`);
  }
});

test('Dekor hat feste Schwellen und hält Abstand zu Stadtflächen', () => {
  assert.ok(lay.dekor.length > 500);
  for (const d of lay.dekor) assert.ok(d.t >= 0 && d.t < 1 && typeof d.art === 'string', JSON.stringify(d));
  for (const s of lay.staedte) {
    const x0 = s.at[0] - s.U / 2, x1 = s.at[0] + s.U / 2, y0 = s.at[1] - s.V / 2, y1 = s.at[1] + s.V / 2;
    for (const d of lay.dekor.filter((d) => !d.wasser)) assert.ok(!(d.at[0] > x0 && d.at[0] < x1 && d.at[1] > y0 && d.at[1] < y1), `${d.art} in ${s.k}`);
  }
});

test('Budget: karte.json höchstens 150 KB nach Brotli', () => {
  const n = brotliCompressSync(Buffer.from(JSON.stringify(lay))).length;
  assert.ok(n <= 150 * 1024, `${n} Bytes`);
});

test('Schnappschuss der Lage (Inseln, Städte, Plätze auf 1 Einheit)', () => {
  const lage = {
    inseln: Object.fromEntries(lay.inseln.map((i) => [i.id, i.at.map(Math.round)])),
    staedte: Object.fromEntries(lay.staedte.map((s) => [s.k, s.at.map(Math.round)])),
    plaetze: Object.fromEntries(lay.plaetze.map((p) => [p.id, p.at.map(Math.round)])),
  };
  const datei = new URL('./karte-lage.json', import.meta.url);
  if (process.env.KARTE_LAGE_NEU || !existsSync(datei)) { writeFileSync(datei, JSON.stringify(lage, null, 1) + '\n'); return; }
  assert.deepEqual(lage, JSON.parse(readFileSync(datei, 'utf8')), 'Lage verschoben: gewollt? Dann KARTE_LAGE_NEU=1 und Gesamtbild vergleichen');
});
