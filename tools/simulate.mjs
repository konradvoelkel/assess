#!/usr/bin/env node
// Spielt Runden am echten Graphen eines Kurses mit simulierten Personen durch und misst, wie gut die
// Engine sie einordnet. Fehlen einem Konzept Fragen, bekommt es für die Simulation vier Platzhalter.
//
//   node tools/simulate.mjs [kurs] [--runs N]
//
// Personen: "kann alles", "kann nichts", "kann bis Kapitel k" (in Buchreihenfolge), "zufällige
// Lücken" (jedes Konzept mit 30 % unbekannt, und was darauf aufbaut, auch). Jede antwortet mit 5 %
// Patzern und rät bei Unwissen mit 1/n.
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCourse, validate, expandScope } from './course.mjs';
import { Session, seededRng } from '../web/engine.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const runs = Number(args[args.indexOf('--runs') + 1]) || 200;
const name = args.find((a) => !a.startsWith('--') && !/^\d+$/.test(a)) ?? 'eidl';
const loaded = loadCourse(join(root, 'courses', name));
const res = validate(loaded);
if (res.errors.length && !res.concepts.length) { console.error(res.errors.join('\n')); process.exit(1); }
const { course } = loaded;

const questions = res.questions.map((q) => ({ ...q, options: q[course.languages[0]].options }));
const have = new Set(questions.map((q) => q.concept));
for (const c of res.concepts) {
  if (have.has(c.id)) continue;
  for (let i = 1; i <= 4; i++) questions.push({ id: `${c.id}-sim${i}`, concept: c.id, difficulty: 1 + ((i - 1) % 3), type: ['begriff', 'rechnen', 'warum', 'code'][i - 1], correct: 0, options: [0, 1, 2] });
}
const chIndex = new Map(course.chapters.map((c, i) => [c, i]));
const data = {
  concepts: res.concepts.map((c) => ({ id: c.id, requires: c.requires, chapter: c.chapter })),
  questions,
  levels: course.levels.map((lv) => {
    const chs = expandScope(lv.scope, course.chapters);
    return { id: lv.id, scope: res.concepts.filter((c) => chs.has(c.chapter)).map((c) => c.id) };
  }),
};
const byId = new Map(data.concepts.map((c) => [c.id, c]));
const order = res.graph.order;

function closeUnder(unknown) {
  // Was auf Unbekanntem aufbaut, ist auch unbekannt.
  for (const id of order) if (byId.get(id).requires.some((r) => unknown.has(r))) unknown.add(id);
  return unknown;
}

function personas(level, rng) {
  const scope = new Set(level.scope);
  const chs = [...new Set(level.scope.map((id) => byId.get(id).chapter))].sort((a, b) => chIndex.get(a) - chIndex.get(b));
  const all = new Set(data.concepts.map((c) => c.id));
  const cut = chs[Math.floor(chs.length / 2)];
  const half = new Set([...all].filter((id) => chIndex.get(byId.get(id).chapter) < chIndex.get(cut)));
  const random = closeUnder(new Set([...scope].filter(() => rng() < 0.3)));
  return [
    { name: 'kann alles', knows: all },
    { name: 'kann nichts im Level', knows: new Set([...all].filter((id) => !scope.has(id))) },
    { name: `kann bis vor „${cut}“`, knows: half },
    { name: 'zufällige Lücken (30 %)', knows: new Set([...all].filter((id) => !random.has(id))) },
  ];
}

const pct = (x) => `${(100 * x).toFixed(0)} %`;
for (const level of data.levels) {
  const scopeSet = new Set(level.scope);
  console.log(`\n== Level ${level.id}: ${level.scope.length} Konzepte`);
  const proto = personas(level, seededRng(7));
  for (let pi = 0; pi < proto.length; pi++) {
    let asked = 0, wrongStatus = 0, classified = 0, misMastered = 0, misGap = 0, outOfReach = 0, maxChapter = 0, coveredChapters = 0;
    for (let r = 0; r < runs; r++) {
      const rng = seededRng(1000 + r);
      const p = personas(level, seededRng(7 + r))[pi];
      const s = new Session(data, level.id, { rng });
      const chSeen = new Set();
      for (let step; (step = s.next());) {
        if (step.reason === 'frontier' && !s.inReach(step.concept)) outOfReach++;
        const q = step.question;
        const knows = p.knows.has(step.concept);
        const right = knows ? rng() > 0.05 : rng() < 1 / q.options.length;
        s.answer(q.id, right ? q.correct : (q.correct + 1) % q.options.length);
        const ch = byId.get(step.concept).chapter;
        chSeen.add(ch);
        maxChapter = Math.max(maxChapter, chIndex.get(ch));
      }
      asked += s.count;
      coveredChapters += chSeen.size;
      for (const row of s.summary().rows) {
        if (!scopeSet.has(row.id) || row.status === 'open') continue;
        classified++;
        const truth = p.knows.has(row.id);
        if (row.status === 'mastered' && !truth) { wrongStatus++; misMastered++; }
        if (row.status === 'gap' && truth) { wrongStatus++; misGap++; }
      }
    }
    console.log(`  ${proto[pi].name.padEnd(36)} Fragen ${(asked / runs).toFixed(1).padStart(4)}  eingeordnet ${pct(classified / runs / level.scope.length).padStart(5)}  davon falsch ${pct(wrongStatus / Math.max(1, classified)).padStart(4)} (beherrscht ${misMastered}, Lücke ${misGap})  Kapitel/Runde ${(coveredChapters / runs).toFixed(1)}  spätestes ${course.chapters[maxChapter]}${outOfReach ? `  AUSSER REICHWEITE ${outOfReach}` : ''}`);
  }
}
