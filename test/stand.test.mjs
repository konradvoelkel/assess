// Stand je Konzept auf der Karte (web/stand.js): dieselbe Rechnung wie die Auswertung im Chat, aus dem
// gemerkten Protokoll. Ohne Protokoll kein Stand, die Karte bleibt dann ohne Fortschritt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCourse, validate } from '../tools/course.mjs';
import { stand } from '../web/stand.js';

const res = validate(loadCourse(new URL('../courses/eidl', import.meta.url).pathname));
const daten = {
  konzepte: Object.fromEntries(res.concepts.map((c) => [c.id, { c: c.chapter, r: c.requires }])),
  fragen: res.questions.map((q) => [q.id, q.concept, q.difficulty, q.de.options.length]),
};
const day = 20000;
const answers = (concept, correct) => res.questions.filter((q) => q.concept === concept).map((q) => ({ question: q.id, correct, day }));

test('ohne gemerkten Fortschritt kein Stand', () => {
  assert.equal(stand(daten, [], day), null);
});

test('alles richtig: sitzt, geprüft; die Voraussetzungen gelten als erschlossen', () => {
  const s = stand(daten, answers('relu', true), day);
  assert.equal(s.size, res.concepts.length);
  assert.deepEqual(s.get('relu'), { status: 'mastered', tested: true });
  for (const r of ['schwache-ableitung', 'mcculloch-pitts-neuron']) {
    assert.equal(s.get(r).tested, false, r);
    assert.ok(['mastered', 'likely', 'open'].includes(s.get(r).status), r);
  }
  const fern = res.concepts.find((c) => c.chapter !== 'aktivierungsfunktionen' && !c.requires.length && c.id !== 'schwache-ableitung' && c.id !== 'mcculloch-pitts-neuron');
  assert.deepEqual(s.get(fern.id), { status: 'open', tested: false }, 'Unberührtes bleibt offen');
});

test('alles falsch: Lücke', () => {
  assert.equal(stand(daten, answers('relu', false), day).get('relu').status, 'gap');
});

test('Antworten auf Fragen, die es nicht mehr gibt, zählen nicht', () => {
  const s = stand(daten, [{ question: 'gibt-es-nicht-1', correct: true, day }], day);
  assert.ok([...s.values()].every((x) => x.status === 'open' && !x.tested));
});
