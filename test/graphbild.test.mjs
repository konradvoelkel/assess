// Kapitelgraphen auf der Review-Seite (tools/graphbild.mjs): jedes Kapitel des echten Kurses wird ohne
// Kreuzungen und in Spaltenbreite gezeichnet, keine Karten überlappen, jede Kante des Kapitels ist gezeichnet oder steht in
// einer Karte, und zweimal bauen gibt dieselbe Zeichnung.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCourse, validate } from '../tools/course.mjs';
import { plain } from '../tools/render.mjs';
import { chapterLayout, MAX_W } from '../tools/graphbild.mjs';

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
