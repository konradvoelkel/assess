// Kapitelgraphen auf der Review-Seite (tools/graphbild.mjs): jedes Kapitel des echten Kurses wird ohne
// Kreuzungen und in Spaltenbreite gezeichnet, keine Karten überlappen, jede Kante des Kapitels ist
// gezeichnet oder steht in einer Karte, und zweimal bauen gibt dieselbe Zeichnung. Dazu die Gesamtkarte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCourse, validate } from '../tools/course.mjs';
import { plain } from '../tools/render.mjs';
import { chapterLayout, courseMap, KARTE, MAX_W } from '../tools/graphbild.mjs';

const loaded = loadCourse(new URL('../courses/eidl', import.meta.url).pathname);
const res = validate(loaded);
const concepts = res.concepts.map((c) => ({ id: c.id, chapter: c.chapter, requires: c.requires }));
const label = new Map(res.concepts.map((c) => [c.id, plain(c.de.label)]));
const text = (c) => label.get(c.id);
const chapters = loaded.course.chapters.filter((ch) => concepts.some((c) => c.chapter === ch));
const layouts = new Map(chapters.map((ch) => [ch, chapterLayout(concepts, ch, { text })]));

test('jedes Kapitel ist kreuzungsfrei gezeichnet', () => {
  for (const [ch, lay] of layouts) assert.equal(lay.crossings, 0, ch);
});

test('jede Zeichnung passt in die Spalte, ohne Rollbalken', () => {
  for (const [ch, lay] of layouts) assert.ok(lay.width <= MAX_W, `${ch}: ${lay.width} px`);
});

test('Karten überlappen sich nicht', () => {
  for (const [ch, lay] of layouts) {
    const bs = lay.boxes;
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const [a, b] = [bs[i], bs[j]];
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      assert.ok(apart, `${ch}: ${a.id} und ${b.id}`);
    }
  }
});

test('jede Kante am Kapitel ist gezeichnet oder steht in einer Karte', () => {
  for (const [ch, lay] of layouts) {
    const inner = new Set(concepts.filter((c) => c.chapter === ch).map((c) => c.id));
    assert.deepEqual(new Set(lay.boxes.filter((b) => b.kind === 'inner').map((b) => b.id)), inner, ch);
    const shown = new Set(lay.edges.map(([a, b]) => `${a}>${b}`));
    for (const b of lay.boxes.filter((x) => x.kind === 'inner')) {
      for (const v of b.vor) shown.add(`${v.id}>${b.id}`);
      for (const n of b.nach) shown.add(`${b.id}>${n.id}`);
    }
    for (const c of concepts) for (const r of c.requires) {
      if (inner.has(c.id) || inner.has(r)) assert.ok(shown.has(`${r}>${c.id}`), `${ch}: ${r} → ${c.id}`);
    }
  }
});

test('zweimal gebaut, dieselbe Zeichnung', () => {
  const ch = chapters[0];
  assert.deepEqual(chapterLayout(concepts, ch, { text }), layouts.get(ch));
});

// Gesamtkarte (/eidl/karte/): Kapitel als Kästen, darin die Konzepte.
const title = (ch) => loaded.anchors[ch]?.title ?? ch;
const karte = courseMap(concepts, loaded.course.chapters, { text, title });

test('Karte: jedes Konzept steht in genau einem Kasten, innen ohne Kreuzung', () => {
  const seen = new Map();
  for (const c of karte.clusters) {
    assert.equal(c.inner, 0, `${c.id}: Kreuzungen im Kasten`);
    for (const b of c.lay.boxes) {
      assert.equal(b.concept.chapter, c.id, b.id);
      seen.set(b.id, (seen.get(b.id) ?? 0) + 1);
      assert.ok(b.x >= -0.5 && b.x + b.w <= c.w - 2 * KARTE.pad + 0.5, `${b.id} ragt seitlich aus ${c.id}`);
      assert.ok(b.y >= -0.5 && b.y + b.h <= c.h - c.kopf - 3 * KARTE.pad + 0.5, `${b.id} ragt unten aus ${c.id}`);
    }
  }
  assert.equal(seen.size, concepts.length);
  assert.ok([...seen.values()].every((n) => n === 1));
});

test('Karte: Kästen überlappen sich nicht und liegen in der Welt', () => {
  const cs = karte.clusters;
  for (const c of cs) assert.ok(c.x >= 0 && c.y >= 0 && c.x + c.w <= karte.width + 0.5 && c.y + c.h <= karte.height + 0.5, c.id);
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    const [a, b] = [cs[i], cs[j]];
    assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.id} und ${b.id}`);
  }
});

test('Karte: die Kapitelkanten erhalten jede Abhängigkeit zwischen Kapiteln', () => {
  const succ = new Map();
  for (const l of karte.links) {
    if (!succ.has(l.from)) succ.set(l.from, []);
    succ.get(l.from).push(l.to);
  }
  const reach = (a, b, seen = new Set()) => a === b || (succ.get(a) ?? []).some((x) => !seen.has(x) && (seen.add(x), reach(x, b, seen)));
  const chapOf = new Map(concepts.map((c) => [c.id, c.chapter]));
  for (const c of concepts) for (const r of c.requires) {
    if (chapOf.get(r) !== c.chapter) assert.ok(reach(chapOf.get(r), c.chapter), `${r} → ${c.id}`);
  }
  // Ausrichtung links nach rechts: jede Kapitelkante führt nach rechts.
  const at = new Map(karte.clusters.map((c) => [c.id, c]));
  for (const l of karte.links) assert.ok(at.get(l.from).x + at.get(l.from).w < at.get(l.to).x, `${l.from} → ${l.to}`);
});
