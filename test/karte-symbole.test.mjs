// Symbole der Wissenskarte, Phase 2 (DEVELOPMENT_PLAN §3.4): alle Symbole aus Code, Skizze aus derselben Quelle,
// Sprite und Manifest. Geprüft: Vollständigkeit gegen course.yml, Fensterplätze für jede Fragenzahl, Skizze nur in
// Papier- und Graphittönen, keine Schrift und keine fremden Verweise in den Symbolen, Budget, Determinismus.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brotliCompressSync } from 'node:zlib';
import { loadCourse, validate } from '../tools/course.mjs';
import { alleSymbole, sprite, manifest } from '../tools/karte-symbole.mjs';
import { PAPIER, GRAPHIT } from '../tools/karte-symbole/lib.mjs';

const loaded = loadCourse(new URL('../courses/eidl', import.meta.url).pathname);
const res = validate(loaded);
const liste = alleSymbole();
const M = manifest(liste);
const gruppe = (g) => liste.filter((s) => s.gruppe === g);

test('Bestand: 40 Wahrzeichen, 27 Häuser, 25 Dekor, 4 Wunder (mit Schatzinsel), Bauplatz', () => {
  assert.equal(gruppe('wahrzeichen').length, 40);
  assert.equal(gruppe('haus').length, 27);
  assert.equal(gruppe('dekor').length, 25);
  assert.deepEqual(gruppe('wunder').map((s) => s.name).sort(), ['wunder-ds', 'wunder-eidl', 'wunder-mathe', 'wunder-schatz']);
  assert.ok(M.bauplatz);
});

test('jedes Wahrzeichen aus course.yml gibt es als Symbol, und jedes Symbol wird benutzt', () => {
  const kennungen = Object.values(loaded.course.karte.wahrzeichen).map((w) => w.kennung).sort();
  assert.deepEqual(gruppe('wahrzeichen').map((s) => s.name).sort(), kennungen);
});

test('Wunder je Kontinent aus course.yml', () => {
  for (const k of loaded.course.karte.kontinente) assert.ok(M[`wunder-${k.id}`], k.id);
});

test('Häuser: jede Farbfamilie, jedes Stockwerk, jede Dachform; genug Fensterplätze für jede Fragenzahl', () => {
  for (const fam of ['cor', 'tea', 'pur']) for (const fl of [1, 2, 3]) for (const dach of ['sattel', 'quer', 'flach']) {
    const h = M[`haus-${fam}-${fl}-${dach}`];
    assert.ok(h, `haus-${fam}-${fl}-${dach}`);
    assert.equal(h.fenster.length, 4 * fl);
  }
  const proKonzept = new Map(); for (const q of res.questions) proKonzept.set(q.concept, (proKonzept.get(q.concept) ?? 0) + 1);
  assert.ok(Math.max(...proKonzept.values()) <= 12, 'mehr Fragen je Konzept als Fensterplätze im höchsten Haus');
});

test('Skizze nur in Papier- und Graphittönen', () => {
  const erlaubt = new Set([...PAPIER, GRAPHIT, 'none'].map((c) => c.toUpperCase()));
  for (const s of liste.filter((s) => s.skizze)) for (const [, c] of s.skizze.matchAll(/(?:fill|stroke)="([^"]+)"/g)) assert.ok(erlaubt.has(c.toUpperCase()), `${s.name}: ${c}`);
});

test('keine Schrift, keine fremden Verweise, kein <style>, kein Skript in den Symbolen', () => {
  const sp = sprite(liste);
  for (const bad of [/<text/, /href=/, /<style/, /<script/, /<image/, /url\(/]) assert.doesNotMatch(sp, bad);
  const ids = [...sp.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'Ids im Sprite doppelt');
});

test('Anker unten mittig, Maße passen zum viewBox', () => {
  for (const s of liste) { assert.deepEqual(s.anker, [s.W / 2, s.H], s.name); assert.match(s.svg, new RegExp(`viewBox="0 0 ${s.W} ${s.H}"`), s.name); }
});

test('Budget: Sprite und Manifest zusammen höchstens 150 KB nach Brotli', () => {
  const n = brotliCompressSync(Buffer.from(sprite(liste) + JSON.stringify(M))).length;
  assert.ok(n <= 150 * 1024, `${n} Bytes`);
});

test('zweimal erzeugt gibt dasselbe Sprite', () => {
  assert.equal(sprite(alleSymbole()), sprite(liste));
});
