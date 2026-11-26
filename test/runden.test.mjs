// Integration: ganze Runden am echten Kurs, so wie die Seite sie spielt (web/app.js): Session mit den
// bisherigen Antworten aus Fortschritt, fragen bis next() null ist, jede Antwort in Fortschritt notieren,
// danach entscheidet levelStand, ob „Noch eine Runde“ angeboten wird. Bis 1.1.0 bot die Seite nach einem
// ganz richtig gespielten Level „Noch eine Runde“ an, die sofort ohne Frage in der Auswertung endete
// („Noch keine Frage beantwortet“), mit demselben Menü wieder: eine Schleife ohne Ende.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCourse, validate, expandScope } from '../tools/course.mjs';
import { Session, seededRng, levelStand } from '../web/engine.js';
import { Fortschritt } from '../web/fortschritt.js';

const loaded = loadCourse(join('courses', 'eidl'));
const res = validate(loaded);
const { course } = loaded;
const data = {
  concepts: res.concepts.map((c) => ({ id: c.id, requires: c.requires, chapter: c.chapter })),
  questions: res.questions.map((q) => ({ id: q.id, concept: q.concept, difficulty: q.difficulty, type: q.type, correct: q.correct, group: q.group, options: q.de.options })),
  levels: course.levels.map((lv) => {
    const chs = expandScope(lv.scope, course.chapters);
    return { id: lv.id, scope: res.concepts.filter((c) => chs.has(c.chapter)).map((c) => c.id) };
  }),
};
const TAG = 20000;
const erstes = data.levels[0];

// Eine Runde wie in der Seite. antwortet(step, rng) → richtig?
function runde(fortschritt, level, { seed, antwortet, fresh = false }) {
  const rng = seededRng(seed);
  const s = new Session(data, level.id, { rng, past: fresh ? [] : fortschritt.past, today: TAG });
  const gefragt = [];
  for (let step; (step = s.next());) {
    const q = step.question;
    const richtig = antwortet(step, rng);
    const { correct } = s.answer(q.id, richtig ? q.correct : (q.correct + 1) % q.options.length);
    fortschritt.record(q.id, correct, TAG);
    gefragt.push(q.id);
  }
  return { s, gefragt };
}
const stand = (fortschritt, level = erstes) => levelStand(data, level.id, { past: fortschritt.past, today: TAG });
const neu = () => new Fortschritt(course.id, null); // ohne Storage: nichts wird gemerkt, wie ohne Klick

test('erstes Level: es ist „Mathematische Grundlagen“ mit Fragen zu jedem Konzept', () => {
  assert.equal(erstes.id, 'grundlagen');
  const mitFragen = new Set(data.questions.map((q) => q.concept));
  assert.ok(erstes.scope.length >= 5 && erstes.scope.every((id) => mitFragen.has(id)));
});

test('erstes Level ganz richtig durchgespielt: alles sitzt, danach keine leere Runde', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const f = neu();
    assert.equal(stand(f), 'offen');
    const { s, gefragt } = runde(f, erstes, { seed, antwortet: () => true });
    assert.ok(gefragt.length > 0 && gefragt.length <= s.P.maxQuestions, `Seed ${seed}: ${gefragt.length} Fragen`);
    assert.equal(new Set(gefragt).size, gefragt.length, `Seed ${seed}: eine Frage doppelt`);
    for (const id of erstes.scope) assert.equal(s.status(id), 'mastered', `Seed ${seed}: ${id}`);
    const sum = s.summary();
    assert.deepEqual([sum.answered, sum.correct, sum.wrong.length, sum.gaps.length], [gefragt.length, gefragt.length, 0, 0]);
    // Genau hier bot die Seite „Noch eine Runde“ an: Die hätte keine einzige Frage.
    assert.equal(new Session(data, erstes.id, { rng: seededRng(seed), past: f.past, today: TAG }).next(), null);
    assert.equal(stand(f), 'fertig', `Seed ${seed}`);
    // Was die Seite stattdessen anbietet, trägt: das nächste Level und „von vorn“.
    assert.equal(stand(f, data.levels[1]), 'offen');
    const vonVorn = runde(f, erstes, { seed: seed + 100, antwortet: () => true, fresh: true });
    assert.ok(vonVorn.gefragt.length > 0, `Seed ${seed}: von vorn ohne Frage`);
    assert.equal(stand(f), 'fertig');
  }
});

test('erstes Level, wer nichts kann: jede weitere Runde hat Fragen (die zweite Chance für Lücken)', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const f = neu();
    for (let r = 0; r < 4; r++) {
      assert.equal(stand(f), 'offen', `Seed ${seed}, Runde ${r + 1}`);
      const { s, gefragt } = runde(f, erstes, { seed: seed * 10 + r, antwortet: () => false });
      assert.ok(gefragt.length > 0, `Seed ${seed}, Runde ${r + 1} ohne Frage`);
      assert.ok(erstes.scope.every((id) => s.status(id) !== 'mastered'));
    }
  }
});

test('erstes Level, gemischt: Runden enden, sobald alles sitzt, und nie mit einer leeren Runde', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const f = neu();
    let r = 0;
    while (stand(f) === 'offen' && r < 30) {
      const { gefragt } = runde(f, erstes, { seed: seed * 100 + r, antwortet: (_, rng) => rng() < 0.8 });
      assert.ok(gefragt.length > 0, `Seed ${seed}, Runde ${r + 1}: angeboten, aber ohne Frage`);
      r++;
    }
    assert.notEqual(stand(f), 'fest', `Seed ${seed}`);
  }
});
