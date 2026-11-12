// Kapitelseiten (<kurs>/<kapitel>/, Deep Link „Prüfe mich dazu“ aus dem Skript): Jede Runde zu einem
// Kapitel des echten Kurses fragt dessen Konzepte und bleibt unter chapterMaxQuestions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Session, PARAMS, seededRng } from '../web/engine.js';
import { loadCourse, validate } from '../tools/course.mjs';

const loaded = loadCourse(new URL('../courses/eidl', import.meta.url).pathname);
const res = validate(loaded);
const data = {
  concepts: res.concepts.map((c) => ({ id: c.id, chapter: c.chapter, requires: c.requires })),
  questions: res.questions.map((q) => ({ id: q.id, concept: q.concept, difficulty: q.difficulty, correct: q.correct, options: q.de.options, ...(q.group ? { group: q.group } : {}) })),
  levels: [],
};
const asked = new Set(data.questions.map((q) => q.concept));

test('jedes Kapitel mit Fragen taugt als Pfad und hat eine Runde', () => {
  assert.equal(res.errors.length, 0);
  for (const ch of loaded.course.chapters) {
    const scope = data.concepts.filter((c) => c.chapter === ch && asked.has(c.id)).map((c) => c.id);
    if (!scope.length) continue;
    assert.match(ch, /^[a-z0-9-]+(\/[a-z0-9-]+)?$/, ch);
    assert.notEqual(ch.split('/')[0], 'review', ch);
    data.levels.push({ id: `kapitel:${ch}`, scope });
  }
  assert.ok(data.levels.length >= loaded.course.chapters.length - 2, 'fast alle Kapitel haben Fragen');
});

test('wer das Kapitel kann, bekommt nur dessen Konzepte und höchstens chapterMaxQuestions Fragen', () => {
  for (const lv of data.levels) {
    const scope = new Set(lv.scope);
    for (let seed = 1; seed <= 5; seed++) {
      const s = new Session(data, lv.id, { rng: seededRng(seed), params: { maxQuestions: PARAMS.chapterMaxQuestions } });
      let n = 0;
      for (let step; (step = s.next());) {
        assert.ok(scope.has(step.concept), `${lv.id}: ${step.concept} außerhalb`);
        s.answer(step.question.id, step.question.correct);
        n++;
      }
      assert.ok(n >= Math.min(2, scope.size) && n <= PARAMS.chapterMaxQuestions, `${lv.id}: ${n} Fragen`);
    }
  }
});
