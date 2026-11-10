import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { FORMAT, Fortschritt, parse } from '../web/fortschritt.js';

// Ein localStorage zum Mitzählen.
class Speicher {
  constructor() { this.m = new Map(); this.writes = 0; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.writes++; this.m.set(k, String(v)); }
  removeItem(k) { this.writes++; this.m.delete(k); }
}

test('ohne „merken“ schreibt die Seite nichts in den Browser', () => {
  const st = new Speicher();
  const f = new Fortschritt('eidl', st);
  for (let i = 0; i < 40; i++) f.record(`q-${i}`, i % 2 === 0, 20000);
  f.import(JSON.stringify({ format: FORMAT, v: 1, kurs: 'eidl', log: [['z-1', 1, 19999]] }));
  f.serialize();
  assert.equal(st.writes, 0);
  assert.equal(f.saving, false);
  assert.equal(f.log.length, 41);
});

test('„merken“ speichert das Protokoll, ein neuer Besuch liest es, „löschen“ entfernt es', () => {
  const st = new Speicher();
  const f = new Fortschritt('eidl', st);
  f.record('a-1', true, 20000);
  assert.equal(f.enable(), true);
  f.record('a-2', false, 20001);
  const g = new Fortschritt('eidl', st);
  assert.equal(g.saving, true);
  assert.deepEqual(g.past, [{ question: 'a-1', correct: true, day: 20000 }, { question: 'a-2', correct: false, day: 20001 }]);
  assert.equal(g.lastDay, 20001);
  assert.equal(new Fortschritt('ds', st).log.length, 0, 'je Kurs getrennt');
  g.forget();
  assert.equal(st.m.size, 0);
  assert.equal(new Fortschritt('eidl', st).saving, false);
});

test('ein Browser, der nichts speichern lässt, meldet das und bricht nichts', () => {
  const kaputt = { getItem() { throw new Error('gesperrt'); }, setItem() { throw new Error('voll'); }, removeItem() { throw new Error('gesperrt'); } };
  const f = new Fortschritt('eidl', kaputt);
  f.record('a-1', true, 1);
  assert.equal(f.enable(), false);
  assert.equal(f.saving, false);
  f.forget();
  assert.equal(new Fortschritt('eidl', null).enable(), false);
});

test('Import prüft Format und Kurs, verwirft schiefe Einträge und führt zusammen', () => {
  assert.deepEqual(parse('kein json', 'eidl'), { error: 'format' });
  assert.deepEqual(parse(JSON.stringify({ format: 'anders', v: 1, kurs: 'eidl', log: [] }), 'eidl'), { error: 'format' });
  assert.deepEqual(parse(JSON.stringify({ format: FORMAT, v: 1, kurs: 'ds', log: [] }), 'eidl'), { error: 'kurs' });
  const log = [['a-1', 1, 10], ['a-2', 2, 10], [7, 1, 10], ['a-3', 0, -1], ['a-4', 0, 10.5], ['a-5', 0, 1e9], ['a-6', 0]];
  assert.deepEqual(parse(JSON.stringify({ format: FORMAT, v: 1, kurs: 'eidl', log }), 'eidl', 100).log, [['a-1', 1, 10]]);

  const f = new Fortschritt('eidl', new Speicher());
  f.record('b-1', false, 12);
  const r = f.import(JSON.stringify({ format: FORMAT, v: 1, kurs: 'eidl', log: [['a-1', 1, 10], ['b-1', 0, 12]] }));
  assert.deepEqual(r, { added: 1 });
  assert.deepEqual(f.log, [['a-1', 1, 10], ['b-1', 0, 12]]);
  assert.deepEqual(new Fortschritt('eidl', null).import(f.serialize()), { added: 2 }, 'Export lässt sich wieder laden');
});

test('nur fortschritt.js fasst Browser-Storage an', () => {
  for (const f of readdirSync('web')) {
    if (!/\.(js|html)$/.test(f) || f === 'fortschritt.js') continue;
    const src = readFileSync(`web/${f}`, 'utf8');
    assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|document\.cookie|caches\.|serviceWorker/, f);
  }
});
