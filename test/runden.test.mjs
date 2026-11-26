// Integration: ganze Runden am echten Kurs, so wie die Seite sie spielt (web/app.js): Session mit den
// bisherigen Antworten aus Fortschritt, fragen bis next() null ist, jede Antwort in Fortschritt notieren,
// danach entscheidet levelStand, ob „Noch eine Runde“ angeboten wird. Bis 1.1.0 bot die Seite nach einem
// ganz richtig gespielten Level „Noch eine Runde“ an, die sofort ohne Frage in der Auswertung endete
// („Noch keine Frage beantwortet“), mit demselben Menü wieder: eine Schleife ohne Ende.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCourse, validate, expandScope } from '../tools/course.mjs';
import { Session, seededRng, levelStand, ungestellt, PARAMS } from '../web/engine.js';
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
function runde(fortschritt, level, { seed, antwortet, fresh = false, practice = false }) {
  const rng = seededRng(seed);
  const s = new Session(data, level.id, { rng, params: level.params, past: fresh ? [] : fortschritt.past, today: TAG, practice });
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
const stand = (fortschritt, level = erstes) => levelStand(data, level.id, { params: level.params, past: fortschritt.past, today: TAG });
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

// Alles richtig, dann „Weiter üben“, bis keine neue Frage mehr übrig ist: Jede Frage des Levels kommt genau
// einmal neu dran. Bis 1.1.1 hieß es nach der ersten Runde „eine weitere Runde hätte nichts mehr zu fragen“,
// obwohl die Review-Seite zwei Drittel der Fragen zeigte, die nie gestellt worden waren.
function ganzUeben(level, seed) {
  const f = neu();
  const alle = data.questions.filter((q) => level.scope.includes(q.concept)).map((q) => q.id);
  const erste = runde(f, level, { seed, antwortet: () => true });
  assert.equal(stand(f, level), 'fertig');
  assert.ok(ungestellt(data, level.id, f.past) > 0, `Seed ${seed}: schon nach einer Runde alle Fragen gestellt?`);
  const gestellt = new Set(erste.gefragt);
  let r = 0;
  while (ungestellt(data, level.id, f.past) > 0) {
    assert.ok(++r <= 10, `Seed ${seed}: Üben kommt nicht ans Ende`);
    const { gefragt } = runde(f, level, { seed: seed * 1000 + r, antwortet: () => true, practice: true });
    assert.ok(gefragt.length > 0, `Seed ${seed}: „Weiter üben“ angeboten, aber ohne Frage`);
    for (const id of gefragt) {
      assert.ok(!gestellt.has(id), `Seed ${seed}: beim Üben ${id} schon wieder`);
      gestellt.add(id);
    }
    assert.equal(stand(f, level), 'fertig');
  }
  assert.deepEqual([...gestellt].sort(), alle.sort());
  return r;
}

test('erstes Level: nach „alles sitzt“ kommt beim Üben jede noch nicht gestellte Frage genau einmal', () => {
  for (let seed = 1; seed <= 10; seed++) assert.equal(ganzUeben(erstes, seed), 1); // 30 Fragen, eine Übungsrunde
});

test('Kapitelrunde (höchstens 20 Fragen): Üben führt über mehrere Runden durch alle Fragen', () => {
  // Wie levelForChapter in web/app.js; das Kapitel mit den meisten Fragen.
  const zahl = (ch) => data.questions.filter((q) => data.concepts.find((c) => c.id === q.concept).chapter === ch).length;
  const ch = course.chapters.reduce((a, b) => (zahl(b) > zahl(a) ? b : a));
  const asked = new Set(data.questions.map((q) => q.concept));
  const level = { id: `kapitel:${ch}`, chapter: ch, scope: data.concepts.filter((c) => c.chapter === ch && asked.has(c.id)).map((c) => c.id), params: { maxQuestions: PARAMS.chapterMaxQuestions } };
  data.levels.push(level);
  try {
    assert.ok(zahl(ch) > PARAMS.chapterMaxQuestions, `${ch}: ${zahl(ch)} Fragen`);
    for (let seed = 1; seed <= 5; seed++) assert.ok(ganzUeben(level, seed) >= 2, `Seed ${seed}`);
  } finally {
    data.levels.pop();
  }
});

test('Üben nach Fehlern: wer beim Üben patzt, bekommt danach wieder „Noch eine Runde“', () => {
  const f = neu();
  runde(f, erstes, { seed: 7, antwortet: () => true });
  runde(f, erstes, { seed: 8, antwortet: () => false, practice: true });
  assert.equal(stand(f), 'offen');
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
