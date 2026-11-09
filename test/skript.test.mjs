import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anchorsOf, parseDiff, sectionOf } from '../tools/skript.mjs';

const heads = [{ id: 'a', text: 'A', line: 9 }, { id: 'b', text: 'B', line: 40 }];

test('Abschnitt einer Zeile: letzte Überschrift davor, vor der ersten keiner', () => {
  assert.equal(sectionOf(heads, 3), null);
  assert.equal(sectionOf(heads, 9), 'a');
  assert.equal(sectionOf(heads, 39), 'a');
  assert.equal(sectionOf(heads, 200), 'b');
});

test('doppelter Identifier: der Anker zeigt auf die erste Überschrift', () => {
  const pages = { k: { title: 'K', file: 'k.md', headings: [{ id: 'x', text: 'erste', line: 1 }, { id: 'x', text: 'zweite', line: 9 }] } };
  assert.deepEqual(anchorsOf(pages), { k: { title: 'K', anchors: { x: 'erste' } } });
});

test('git diff -U0: Zeilen im neuen Stand, Löschungen, Namen mit Leerzeichen', () => {
  const diff = [
    'diff --git a/p/11-x.md b/p/11-x.md',
    '--- a/p/11-x.md',
    '+++ b/p/11-x.md',
    '@@ -45 +45,9 @@ text',
    '@@ -80,2 +87,0 @@',
    'diff --git a/slides/VL 07.tex b/slides/VL 07.tex',
    '--- a/slides/VL 07.tex\t',
    '+++ b/slides/VL 07.tex\t',
    '@@ -3,2 +3,3 @@',
  ].join('\n');
  const files = parseDiff(diff);
  assert.deepEqual(files.get('p/11-x.md'), [{ line: 45, del: 1, add: 9 }, { line: 87, del: 2, add: 0 }]);
  assert.deepEqual(files.get('slides/VL 07.tex'), [{ line: 3, del: 2, add: 3 }]);
});
