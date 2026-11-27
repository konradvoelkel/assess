import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Session, analyseGraph, seededRng, levelStand } from '../web/engine.js';

// Ein kleiner Graph mit zwei Wurzeln, einer Kette und einer Vereinigung:
//   a ─ b ─ c ─ d
//   x ─ y ─┘      (c braucht b und y)
function toy({ perConcept = 4 } = {}) {
  const concepts = [
    { id: 'a', requires: [], chapter: 'k1' },
    { id: 'b', requires: ['a'], chapter: 'k1' },
    { id: 'x', requires: [], chapter: 'k2' },
    { id: 'y', requires: ['x'], chapter: 'k2' },
    { id: 'c', requires: ['b', 'y'], chapter: 'k3' },
    { id: 'd', requires: ['c'], chapter: 'k3' },
  ];
  const types = ['begriff', 'rechnen', 'warum', 'code'];
  const questions = concepts.flatMap((c) =>
    Array.from({ length: perConcept }, (_, i) => ({
      id: `${c.id}-${i + 1}`, concept: c.id, difficulty: 1 + (i % 3), type: types[i % 4], correct: 0, options: ['r', 'f1', 'f2'],
    })));
  return {
    concepts, questions,
    levels: [
      { id: 'alles', scope: concepts.map((c) => c.id) },
      { id: 'oben', scope: ['c', 'd'] },
    ],
  };
}

// Simulierte Person: kann genau die Konzepte in `knows`, sonst antwortet sie falsch.
function run(data, level, knows, seed = 1, params = {}) {
  const s = new Session(data, level, { rng: seededRng(seed), params });
  const asked = [];
  for (let step; (step = s.next());) {
    asked.push({ ...step, reachableWhenAsked: s.inReach(step.concept) });
    s.answer(step.question.id, knows.has(step.concept) ? step.question.correct : 1);
  }
  return { s, asked };
}

test('analyseGraph findet Tiefe und lehnt Zyklen und unbekannte Kanten ab', () => {
  const { depth } = analyseGraph(toy().concepts);
  assert.equal(depth.get('a'), 0);
  assert.equal(depth.get('c'), 2);
  assert.equal(depth.get('d'), 3);
  assert.throws(() => analyseGraph([{ id: 'p', requires: ['q'] }, { id: 'q', requires: ['p'] }]), /Zyklus/);
  assert.throws(() => analyseGraph([{ id: 'p', requires: ['fehlt'] }]), /unbekannte/);
});

test('keine Frage doppelt, nie mehr als maxQuestions', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const { asked } = run(toy({ perConcept: 8 }), 'alles', new Set(['a', 'x']), seed, { maxQuestions: 12 });
    const ids = asked.map((a) => a.question.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.length <= 12);
  }
});

test('gefragt wird nur, was in Reichweite ist', () => {
  for (let seed = 1; seed <= 50; seed++) {
    for (const knows of [new Set(), new Set(['a']), new Set(['a', 'b', 'x']), new Set(['a', 'b', 'x', 'y', 'c'])]) {
      const { asked } = run(toy(), 'alles', knows, seed);
      for (const a of asked) if (a.reason === 'frontier') assert.ok(a.reachableWhenAsked, `${a.concept} außer Reichweite gefragt`);
    }
  }
});

test('wer b nicht kann, bekommt c und d nicht gestellt', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const { s, asked } = run(toy(), 'alles', new Set(['a', 'x', 'y']), seed);
    const failedB = asked.findIndex((a) => a.concept === 'b');
    if (failedB < 0) continue;
    // Nach dem ersten Fehler an b darf nichts mehr kommen, was auf b aufbaut.
    for (const a of asked.slice(failedB + 1)) assert.ok(!['c', 'd'].includes(a.concept), `seed ${seed}: ${a.concept} nach Fehler an b`);
    assert.equal(s.status('b'), 'gap');
  }
});

test('ein Fehler steigt zu den Voraussetzungen ab, auch außerhalb des Levels', () => {
  // Level "oben" enthält nur c und d, und beides ist falsch. Nach dem ersten Fehler kommt sofort
  // eine Diagnosefrage, und sie reicht bis b, das außerhalb des Levels liegt.
  for (let seed = 1; seed <= 30; seed++) {
    const { asked } = run(toy(), 'oben', new Set(['a', 'x', 'y']), seed);
    assert.ok(['c', 'd'].includes(asked[0].concept));
    assert.equal(asked[1].reason, 'diagnose', `seed ${seed}`);
    assert.ok(asked.some((a) => a.concept === 'b' && a.reason === 'diagnose'), `seed ${seed}: b nicht diagnostiziert`);
  }
});

test('wer alles kann, endet mit allem beherrscht oder wahrscheinlich, ohne Lücken', () => {
  const all = new Set(toy().concepts.map((c) => c.id));
  for (let seed = 1; seed <= 20; seed++) {
    const { s } = run(toy(), 'alles', all, seed);
    const sum = s.summary();
    assert.equal(sum.gaps.length, 0);
    assert.equal(sum.correct, sum.answered);
    for (const r of sum.rows) assert.ok(r.p >= 0.6, `${r.id} p=${r.p}`);
  }
});

test('wer nichts kann, hat am Ende Lücken an den Wurzeln und nichts Beherrschtes', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const { s } = run(toy(), 'alles', new Set(), seed);
    const sum = s.summary();
    assert.ok(sum.gaps.some((r) => ['a', 'x'].includes(r.id)), `seed ${seed}: keine Wurzel als Lücke`);
    assert.ok(sum.rows.every((r) => r.status !== 'mastered'));
  }
});

test('getestete Konzepte werden richtig eingeordnet', () => {
  const knows = new Set(['a', 'b', 'x']);
  for (let seed = 1; seed <= 30; seed++) {
    const { s } = run(toy(), 'alles', knows, seed);
    for (const r of s.summary().rows) {
      if (!r.tested) continue;
      if (knows.has(r.id)) assert.notEqual(r.status, 'gap', `seed ${seed}: ${r.id} fälschlich Lücke`);
      else assert.notEqual(r.status, 'mastered', `seed ${seed}: ${r.id} fälschlich beherrscht`);
    }
  }
});

test('"als Nächstes" nennt die Grenze: in Reichweite, nicht beherrscht', () => {
  const { s } = run(toy(), 'alles', new Set(['a', 'x']), 5);
  const next = s.summary().next.map((r) => r.id);
  assert.ok(next.includes('b') || next.includes('y'));
  assert.ok(!next.includes('d'));
});

test('derselbe Seed ergibt dieselbe Runde', () => {
  const a = run(toy(), 'alles', new Set(['a']), 42).asked.map((x) => x.question.id);
  const b = run(toy(), 'alles', new Set(['a']), 42).asked.map((x) => x.question.id);
  assert.deepEqual(a, b);
});

test('die Runde beginnt flach und wird tiefer', () => {
  // Eine lange Kette mit Seitenästen, damit es etwas zu steigern gibt.
  const concepts = [];
  for (let i = 0; i < 12; i++) {
    concepts.push({ id: `k${i}`, requires: i ? [`k${i - 1}`] : [], chapter: `c${i}` });
    concepts.push({ id: `s${i}`, requires: i ? [`k${i - 1}`] : [], chapter: `c${i}` });
  }
  const questions = concepts.flatMap((c) => [1, 2, 3].map((d) => ({ id: `${c.id}-${d}`, concept: c.id, difficulty: d, type: 'begriff', correct: 0, options: ['r', 'f', 'g'] })));
  const data = { concepts, questions, levels: [{ id: 'alles', scope: concepts.map((c) => c.id) }] };
  const { depth } = analyseGraph(concepts);
  let early = 0, late = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const all = new Set(concepts.map((c) => c.id));
    const { asked } = run(data, 'alles', all, seed, { maxQuestions: 20 });
    early += asked.slice(0, 5).reduce((s, a) => s + depth.get(a.concept), 0) / 5;
    late += asked.slice(-5).reduce((s, a) => s + depth.get(a.concept), 0) / 5;
  }
  assert.ok(late > early + 3 * 30, `früh ${early / 30}, spät ${late / 30}`);
});

// Eine breite Schicht unabhängiger Konzepte über einer Wurzelschicht, je drei Fragen der Stufen 1–3.
function wide(n = 40) {
  const concepts = [];
  for (let i = 0; i < n; i++) concepts.push({ id: `r${i}`, requires: [], chapter: `c${i % 8}` });
  for (let i = 0; i < n; i++) concepts.push({ id: `t${i}`, requires: [`r${i}`], chapter: `d${i % 8}` });
  const questions = concepts.flatMap((c) => [1, 2, 3].map((d) => ({ id: `${c.id}-${d}`, concept: c.id, difficulty: d, type: ['begriff', 'rechnen', 'warum'][d - 1], correct: 0, options: ['r', 'f', 'g'] })));
  return { concepts, questions, levels: [{ id: 'alles', scope: concepts.map((c) => c.id) }, { id: 'oben', scope: concepts.filter((c) => c.id[0] === 't').map((c) => c.id) }] };
}

test('Rückfragen zu Voraussetzungen sind leicht, auch spät in der Runde', () => {
  // Wer oben alles verfehlt, wird nach jedem Fehler zur Wurzel gefragt. Die Wurzeln gelten als
  // mitgebracht (p = 0,8); früher hieß das Stufe 3.
  const data = wide();
  for (let seed = 1; seed <= 20; seed++) {
    const { asked } = run(data, 'oben', new Set(data.concepts.filter((c) => c.id[0] === 'r').map((c) => c.id)), seed);
    const diag = asked.filter((a) => a.reason === 'diagnose');
    assert.ok(diag.length >= 5, `seed ${seed}: nur ${diag.length} Rückfragen`);
    for (const a of diag) assert.equal(a.question.difficulty, 1, `seed ${seed}: ${a.question.id}`);
  }
});

test('wer fast alles richtig hat, bekommt Stufe 3, auch bei Konzepten, die zum ersten Mal drankommen', () => {
  const data = wide();
  const all = new Set(data.concepts.map((c) => c.id));
  for (let seed = 1; seed <= 20; seed++) {
    const { asked } = run(data, 'alles', all, seed);
    assert.equal(new Set(asked.map((a) => a.concept)).size, asked.length, 'kein Konzept zweimal');
    const d = asked.map((a) => a.question.difficulty);
    assert.ok(d.slice(0, 6).every((x) => x === 1), `seed ${seed}: Anfang ${d.slice(0, 6)}`);
    assert.ok(d.filter((x) => x === 3).length >= 10, `seed ${seed}: ${d.join('')}`);
  }
});

test('wer zuletzt fast alles falsch hatte, bekommt leichtere Fragen', () => {
  // Niemand kann etwas: Nach den ersten sechs Antworten bleibt die Zielstufe unten.
  const data = wide();
  for (let seed = 1; seed <= 20; seed++) {
    const { asked } = run(data, 'alles', new Set(), seed);
    for (const a of asked.slice(6)) assert.equal(a.question.difficulty, 1, `seed ${seed}: ${a.question.id}`);
  }
});

test('aus einer Gruppe fast gleicher Fragen kommt nur eine je Runde, solange es andere gibt', () => {
  // a-1, b-1 und c-1 fragen fast dasselbe. Mit Gruppe kommt höchstens eine davon; ohne kämen meist mehrere.
  const all = new Set(toy().concepts.map((c) => c.id));
  const twins = ['a-1', 'b-1', 'c-1', 'x-1', 'y-1', 'd-1'];
  let without = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const data = toy({ perConcept: 6 });
    without += run(data, 'alles', all, seed, { maxQuestions: 12 }).asked.filter((a) => twins.includes(a.question.id)).length;
    for (const q of data.questions) if (twins.includes(q.id)) q.group = 'zwilling';
    const n = run(data, 'alles', all, seed, { maxQuestions: 12 }).asked.filter((a) => twins.includes(a.question.id)).length;
    assert.ok(n <= 1, `seed ${seed}: ${n} aus der Gruppe`);
  }
  assert.ok(without > 30 * 1.5, `ohne Gruppe nur ${without / 30} je Runde`);
});

test('die Auswertung nennt, was falsch beantwortet wurde, und „als Nächstes“ nichts Erledigtes', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const { s, asked } = run(toy(), 'alles', new Set(['a', 'x']), seed);
    const sum = s.summary();
    const wrong = new Set(asked.filter((a) => a.concept !== 'a' && a.concept !== 'x').map((a) => a.concept));
    assert.deepEqual(new Set(sum.wrong.map((r) => r.id)), wrong, `seed ${seed}`);
    for (const r of sum.next) {
      assert.ok(['open', 'gap'].includes(r.status), `seed ${seed}: ${r.id} ist ${r.status}`);
      assert.ok(!(r.evidence[0] > 0 && r.evidence[1] === 0), `seed ${seed}: ${r.id} gerade richtig beantwortet`);
    }
  }
});

// Frühere Runden (DEVELOPMENT_PLAN §3.1): past = [{question, correct, day}].
const past = (ids, correct, day = 100) => ids.map((question) => ({ question, correct, day }));

test('frühere richtige Antworten zählen: was schon sitzt, wird nicht wieder gefragt', () => {
  const p = past(['a-2', 'a-3', 'b-2', 'b-3', 'x-2', 'x-3'], true);
  for (let seed = 1; seed <= 20; seed++) {
    const s = new Session(toy(), 'alles', { rng: seededRng(seed), past: p, today: 100 });
    for (const id of ['a', 'b', 'x']) assert.equal(s.status(id), 'mastered', id);
    assert.ok(!['a', 'b', 'x'].includes(s.next().concept), `seed ${seed}`);
    assert.equal(s.summary().past, 6);
    assert.ok(s.summary().rows.find((r) => r.id === 'a').tested);
  }
});

test('alte Antworten verblassen: nach 300 Tagen zählen sie kaum noch', () => {
  const p = past(['a-2', 'a-3', 'b-1', 'b-2'], true, 0);
  const fresh = new Session(toy(), 'alles');
  const old = new Session(toy(), 'alles', { past: p, today: 300 });
  const recent = new Session(toy(), 'alles', { past: p, today: 0 });
  for (const id of ['a', 'b']) {
    assert.ok(Math.abs(old.prob(id) - fresh.prob(id)) < 0.01, `${id}: ${old.prob(id)}`);
    assert.ok(recent.prob(id) > old.prob(id) + 0.2, id);
  }
});

test('Fragen, die es nicht mehr gibt, fallen beim Abspielen heraus', () => {
  const s = new Session(toy(), 'alles', { past: [...past(['weg-1'], false), ...past(['a-1'], true)], today: 100 });
  assert.equal(s.pastCount, 1);
  assert.equal(new Session(toy(), 'alles', { past: past(['weg-1'], false) }).prob('a'), new Session(toy(), 'alles').prob('a'));
});

test('früher richtig beantwortete Fragen kommen nicht wieder, solange das Konzept andere hat', () => {
  // Alt genug, dass die Wahrscheinlichkeiten fast beim Prior bleiben: Die Konzepte kommen dran, nur
  // eben mit anderen Fragen.
  const seen = toy().concepts.map((c) => `${c.id}-1`);
  const all = new Set(toy().concepts.map((c) => c.id));
  for (let seed = 1; seed <= 30; seed++) {
    const s = new Session(toy(), 'alles', { rng: seededRng(seed), past: past(seen, true, 0), today: 1000 });
    for (let step; (step = s.next());) {
      assert.ok(!seen.includes(step.question.id), `seed ${seed}: ${step.question.id}`);
      s.answer(step.question.id, all.has(step.concept) ? step.question.correct : 1);
    }
  }
});

test('eine frühere Lücke darf wieder drankommen', () => {
  let again = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const s = new Session(toy(), 'alles', { rng: seededRng(seed), past: past(['b-1', 'b-2'], false), today: 100 });
    assert.equal(s.status('b'), 'gap');
    const asked = [];
    for (let step; (step = s.next());) { asked.push(step.concept); s.answer(step.question.id, step.question.correct); }
    if (asked.includes('b')) again++;
  }
  assert.equal(again, 20);
});

test('levelStand: offen, fertig, oder fest (nichts zu fragen, weil eine Voraussetzung nicht sitzt)', () => {
  const data = toy();
  const alle = (ids, correct) => ids.flatMap((id) => [1, 2, 3, 4].map((i) => ({ question: `${id}-${i}`, correct, day: 0 })));
  assert.equal(levelStand(data, 'oben'), 'offen');
  assert.equal(levelStand(data, 'oben', { past: alle(['c', 'd'], true) }), 'fertig');
  // b liegt unter dem Level „oben“ und ist oft verfehlt: c und d sind außer Reichweite. Bis 1.1.2 war das
  // „fest“; jetzt fragt die Runde den Unterbau (b).
  assert.equal(levelStand(data, 'oben', { past: alle(['b'], false) }), 'offen');
  // „fest“ bleibt, wenn der Unterbau keine Fragen hat.
  const ohne = { ...data, questions: data.questions.filter((q) => q.concept === 'c'), levels: [{ id: 'c', scope: ['c'] }] };
  assert.equal(levelStand(ohne, 'c', { params: { priorBelowScope: 0.3 } }), 'fest');
  assert.equal(new Session(ohne, 'c', { params: { priorBelowScope: 0.3 } }).next(), null);
});

test('Unterbau: Hängt das Level an einer verfehlten Voraussetzung darunter, fragt die Runde sie (leicht)', () => {
  const data = toy();
  // b in einer früheren Runde zweimal verfehlt (Diagnose und zweite Chance): eine Lücke.
  const past = [1, 2].map((i) => ({ question: `b-${i}`, correct: false, day: 0 }));
  assert.equal(new Session(data, 'oben', { past }).status('b'), 'gap');
  for (let seed = 1; seed <= 20; seed++) {
    // Wer b inzwischen kann: b kommt als Unterbau, danach sind c und d wieder dran.
    const s = new Session(data, 'oben', { rng: seededRng(seed), past });
    assert.ok(!s.inReach('c'));
    const first = s.next();
    assert.deepEqual([first.concept, first.reason, first.question.difficulty], ['b', 'foundation', 1], `Seed ${seed}`);
    const asked = [];
    for (let step; (step = s.next());) { asked.push(step); s.answer(step.question.id, step.question.correct); }
    // Eine richtige Antwort reicht: b trägt wieder, obwohl p noch unter REACH liegen kann.
    assert.deepEqual(asked.filter((a) => a.reason === 'foundation').map((a) => a.concept), ['b'], `Seed ${seed}`);
    assert.ok(asked.some((a) => a.concept === 'c' && a.reason === 'frontier'), `Seed ${seed}: c nicht wieder dran`);
    assert.ok(s.inReach('c'));
    // Wer b weiter nicht kann: höchstens zwei Fragen zu b (und darunter a), dann endet die Runde ohne c und d.
    const t = new Session(data, 'oben', { rng: seededRng(seed), past });
    const wrong = [];
    for (let step; (step = t.next());) { wrong.push(step); t.answer(step.question.id, (step.question.correct + 1) % 3); }
    assert.ok(wrong.filter((a) => a.concept === 'b').length <= 2, `Seed ${seed}`);
    assert.ok(!wrong.some((a) => a.concept === 'c' || a.concept === 'd'), `Seed ${seed}`);
    assert.equal(t.status('b'), 'gap');
    // Die nächste Runde gibt b wieder eine Chance (die Regeln der Runde gelten nur in ihr).
    assert.equal(levelStand(data, 'oben', { past: [...past, ...wrong.map((a) => ({ question: a.question.id, correct: false, day: 0 }))] }), 'offen');
  }
});
