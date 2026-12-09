// Fragetexte je Kapitel (1.6.3): data.<lang>.json ist nur noch der Index (Graph, Konzepte, Fragen ohne Text, mit n = Zahl der
// Antworten), die Texte liegen in fragen/<kapitel>.<lang>.json. Vorher waren es 8 MB (534 KB gzip) auf jeder Kapitelseite.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Session, seededRng } from '../web/engine.js';

const lies = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('die Engine rechnet mit n statt options, solange die Texte noch nicht da sind', () => {
  const concepts = [{ id: 'a', requires: [], chapter: 'k1' }, { id: 'b', requires: ['a'], chapter: 'k1' }];
  const questions = concepts.flatMap((c) => [1, 2, 3].map((i) => ({ id: `${c.id}-${i}`, concept: c.id, difficulty: i, type: 'begriff', correct: 0, n: 3 })));
  const s = new Session({ concepts, questions, levels: [{ id: 'l', scope: ['a', 'b'] }] }, 'l', { rng: seededRng(1) });
  const step = s.next();
  assert.ok(step);
  assert.doesNotThrow(() => s.answer(step.question.id, 0));
});

test('Bau und Chat benennen die Kapiteldateien gleich, der Index trägt keinen Text', () => {
  const build = lies('tools/build.mjs'), app = lies('web/app.js');
  assert.match(build, /const fragenDatei = \(ch\) => ch\.replaceAll\('\/', '__'\);/);
  assert.match(app, /fetch\(`\$\{base\}fragen\/\$\{ch\.replaceAll\('\/', '__'\)\}\.\$\{lang\}\.json`\)/);
  assert.match(build, /for \(const \{ q, options, explain, \.\.\.meta \} of voll\.questions\)/);
  assert.match(build, /questions: voll\.questions\.map\(\(\{ q, options, explain, \.\.\.meta \}\) => \(\{ \.\.\.meta, n: options\.length \}\)\)/);
  assert.match(build, /RESERVED = new Set\(\[[^\]]*'fragen'/);   // kein Kapitel darf fragen/ heißen
});

test('Chat: Texte werden vorgeladen, fehlende vor der Frage geholt, Fehler werden gemeldet', () => {
  const app = lies('web/app.js'), html = lies('web/course.html');
  assert.match(app, /for \(const ch of kapitelDerFragen\(level\.scope\)\) ladeKapitel\(ch\)\.catch/);
  assert.match(app, /if \(step\.question\.q == null\) \{\s*try \{ await ladeKapitel\(/);
  assert.match(app, /say\(t\(lang, 'loadError'\)/);
  assert.match(html, /\{\{fragenPreload\}\}/);
});
